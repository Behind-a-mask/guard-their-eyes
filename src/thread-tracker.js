(function createThreadTracker({ data, api, isUserscript, navigate, getAccountId }) {
  const interval = 5 * 60 * 1000;
  const storagePrefix = 'gcvTrackedThreads:';
  let token = '', accountId = '', state = data.empty(), context = null, generation = 0;
  let panel = null, panelSignature = '', headerButton = null, navLink = null, nativeList = null, nativeHeader = null;
  let valueListener = null, lastReadRoute = '', checking = false, retryTimer = 0;
  const make = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const owned = node => { node.setAttribute('data-gcv-tracker-ui', ''); return node; };
  const action = (label, callback) => {
    const node = make('button', label);
    node.type = 'button';
    node.addEventListener('click', callback);
    return node;
  };
  function notice(message) {
    const node = owned(make('div', message, 'gcv-tracker-notice'));
    node.setAttribute('role', 'status');
    document.body.append(node);
    setTimeout(() => node.remove(), 5000);
  }
  function currentThread() {
    const match = location.pathname.match(/^\/forum\/threads\/([^/]+)\/([^/]+)\/?$/);
    if (!match || !data.key(match[1], match[2])) return null;
    return { categorySlug: match[1], slug: match[2], key: data.key(match[1], match[2]) };
  }
  function send(actionName, fields = {}) {
    const message = { type: 'gcv-thread-tracker', action: actionName, token, ...fields };
    if (globalThis.browser?.runtime?.sendMessage) return api.runtime.sendMessage(message);
    return new Promise((resolve, reject) => api.runtime.sendMessage(message, result => {
      if (api.runtime.lastError) reject(new Error('Thread tracking is unavailable.'));
      else resolve(result);
    }));
  }
  function request(query, variables) {
    const body = JSON.stringify({ query, variables });
    const headers = { 'Content-Type': 'application/json', authorization: 'Bearer ' + token };
    if (typeof GM_xmlhttpRequest === 'function') return new Promise((resolve, reject) => {
      GM_xmlhttpRequest({
        method: 'POST', url: data.endpoint, headers, data: body, timeout: 15000, anonymous: true,
        onload: response => {
          try {
            if (response.status < 200 || response.status >= 300) throw new Error();
            resolve(JSON.parse(response.responseText));
          } catch (_) { reject(new Error('Forum request failed.')); }
        },
        onerror: () => reject(new Error('Forum request failed.')),
        ontimeout: () => reject(new Error('Forum request timed out.'))
      });
    });
    return fetch(data.endpoint, { method: 'POST', headers, body, credentials: 'omit', redirect: 'error' })
      .then(response => { if (!response.ok) throw new Error('Forum request failed.'); return response.json(); });
  }
  const storeKey = () => storagePrefix + accountId;
  function readStore() {
    try { return data.normalize(GM_getValue(storeKey(), null)); }
    catch (_) { return data.empty(); }
  }
  function writeStore(value) { GM_setValue(storeKey(), value); }
  function accept(value) {
    state = data.normalize(value);
    panelSignature = '';
    render();
  }
  async function withLock(task) {
    const name = 'gcv-thread-check:' + accountId;
    if (navigator.locks?.request) return navigator.locks.request(name, task);
    const lease = name + ':lease';
    const owner = String(Math.random()) + ':' + Date.now();
    try {
      const existing = JSON.parse(localStorage.getItem(lease) || 'null');
      if (existing && existing.until > Date.now()) return;
      localStorage.setItem(lease, JSON.stringify({ owner, until: Date.now() + 60000 }));
      if (JSON.parse(localStorage.getItem(lease) || '{}').owner !== owner) return;
    } catch (_) { return task(); }
    try { return await task(); }
    finally {
      try {
        if (JSON.parse(localStorage.getItem(lease) || '{}').owner === owner) localStorage.removeItem(lease);
      } catch (_) { /* Storage can be unavailable. */ }
    }
  }
  function notify(item) {
    const open = () => {
      const href = data.url(item.categorySlug, item.slug);
      if (typeof GM_openInTab === 'function') GM_openInTab(href, { active: true });
      else window.open(href, '_blank', 'noopener');
    };
    try {
      if (typeof GM_notification === 'function') {
        GM_notification({ title: 'Tracked thread updated', text: 'A tracked GYE thread has new posts.', onclick: open });
      } else if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        const notification = new Notification('Tracked thread updated', { body: 'A tracked GYE thread has new posts.' });
        notification.onclick = () => { open(); notification.close(); };
      }
    } catch (_) { /* In-app unread state remains available. */ }
  }
  function requestPermission() {
    if (!isUserscript || typeof GM_notification === 'function' || typeof Notification === 'undefined') return;
    if (Notification.permission === 'default') {
      Promise.resolve(Notification.requestPermission()).then(permission => {
        if (permission !== 'granted') notice('Browser notifications are blocked. Tracked activity will still appear in Unread.');
      }).catch(() => {});
    } else if (Notification.permission === 'denied') {
      notice('Browser notifications are blocked. Tracked activity will still appear in Unread.');
    }
  }
  async function check(force = false) {
    if (!token || !accountId || checking) return;
    if (!isUserscript) {
      if (force) {
        checking = true;
        try {
          const result = await send('check');
          if (result.ok) accept(result.state);
          else notice(result.error || 'Could not check tracked threads.');
        } catch (_) { notice('Could not check tracked threads.'); }
        finally { checking = false; }
      }
      return;
    }
    checking = true;
    const version = generation;
    try {
      await withLock(async () => {
        if (version !== generation) return;
        const before = readStore();
        if (!force && Date.now() - before.checkedAt < interval) return;
        const snapshots = [];
        await data.check(before, request, snapshot => { snapshots.push(snapshot); });
        if (version !== generation) return;
        const latest = readStore();
        const changes = snapshots.filter(snapshot => data.update(latest, snapshot));
        latest.checkedAt = Date.now();
        writeStore(latest);
        accept(latest);
        if (latest.notifications) for (const item of changes) notify(item);
      });
    } finally { checking = false; }
  }
  async function change(actionName, fields) {
    if (!token || !accountId) return false;
    const version = generation;
    try {
      if (!isUserscript) {
        const result = await send(actionName, fields);
        if (version !== generation) return false;
        if (!result.ok) throw new Error(result.error || 'Could not update tracking.');
        accept(result.state);
        return true;
      }
      let snapshot;
      if (actionName === 'track') snapshot = await data.thread(request, fields.categorySlug, fields.slug);
      if (version !== generation) return false;
      await withLock(async () => {
        if (version !== generation) return;
        const latest = readStore();
        const key = data.key(fields.categorySlug, fields.slug);
        if (actionName === 'track') data.add(latest, snapshot);
        else if (actionName === 'untrack' && key) delete latest.threads[key];
        else if (actionName === 'read' && key && latest.threads[key]) latest.threads[key].unread = false;
        else if (actionName === 'notifications') latest.notifications = fields.enabled;
        else return;
        writeStore(latest);
        accept(latest);
      });
      return true;
    } catch (error) {
      if (version === generation) notice(error.message || 'Could not update tracking.');
      return false;
    }
  }
  function disconnectListener() {
    if (valueListener != null && typeof GM_removeValueChangeListener === 'function') GM_removeValueChangeListener(valueListener);
    valueListener = null;
  }
  async function connect(nextToken) {
    clearTimeout(retryTimer);
    const previous = token;
    token = nextToken;
    const version = ++generation;
    accountId = '';
    state = data.empty();
    lastReadRoute = '';
    disconnectListener();
    clearUi();
    render();
    if (!isUserscript && previous && !nextToken) send('logout', { token: previous }).catch(() => {});
    if (!nextToken) return;
    try {
      const result = isUserscript
        ? { ok: true, id: await getAccountId(nextToken).catch(() => data.account(request)) }
        : await send('session');
      if (version !== generation) return;
      if (!result.ok || !result.id) throw new Error('Sign in to track threads.');
      accountId = result.id;
      if (isUserscript) {
        state = readStore();
        if (typeof GM_addValueChangeListener === 'function') {
          valueListener = GM_addValueChangeListener(storeKey(), (_key, _old, value) => {
            if (version === generation) accept(value);
          });
        }
      } else {
        const loaded = await send('get');
        if (version !== generation) return;
        if (!loaded.ok) throw new Error('Thread tracking is unavailable.');
        state = data.normalize(loaded.state);
      }
      render();
      if (isUserscript) check().catch(() => {});
    } catch (_) {
      // The forum can expose its token before its account service is ready.
      if (version === generation && token) retryTimer = setTimeout(() => connect(token), 30000);
    }
  }
  function clearUi() {
    headerButton?.parentElement?.removeAttribute('data-gcv-tracker-title');
    headerButton?.remove(); headerButton = null;
    navLink?.remove(); navLink = null;
    panel?.remove(); panel = null; panelSignature = '';
    nativeList?.removeAttribute('data-gcv-tracker-list');
    nativeHeader?.removeAttribute('data-gcv-tracker-native-header');
    nativeList = nativeHeader = null;
  }
  function star() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', 'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z');
    svg.append(path);
    return svg;
  }
  function mountHeader(thread) {
    const { root, chat, paneHeader } = context;
    const title = chat ? null : root.querySelector('header h1');
    const nativeHeader = title?.closest('header');
    // The forum puts the heading inside a title group, itself inside the title row.
    const row = title?.parentElement?.parentElement;
    const nativeRow = row && row !== nativeHeader && nativeHeader?.contains(row) ? row : title?.parentElement;
    const target = chat ? (paneHeader && !paneHeader.hidden ? paneHeader : null) : nativeRow;
    if (!thread || !target || (chat && !accountId)) {
      headerButton?.parentElement?.removeAttribute('data-gcv-tracker-title');
      headerButton?.remove(); headerButton = null; return;
    }
    if (!headerButton || headerButton.parentElement !== target) {
      headerButton?.parentElement?.removeAttribute('data-gcv-tracker-title');
      headerButton?.remove();
      headerButton = owned(action('', () => {
        const current = currentThread();
        if (!current) return;
        if (state.threads[current.key]) change('untrack', current);
        else {
          if (state.notifications) requestPermission();
          change('track', current);
        }
      }));
      headerButton.className = chat ? 'gcv-icon-button gcv-tracker-toggle' : 'gcv-tracker-toggle';
      headerButton.append(star(), make('span'));
      if (!chat) target.setAttribute('data-gcv-tracker-title', '');
      target.append(headerButton);
    }
    const tracked = !!state.threads[thread.key];
    const label = !accountId ? (token ? 'Loading thread tracking' : 'Sign in to track threads')
      : tracked ? 'Untrack thread' : 'Track thread';
    headerButton.disabled = !accountId;
    headerButton.title = label;
    headerButton.setAttribute('aria-label', label);
    headerButton.setAttribute('aria-pressed', String(tracked));
    const text = headerButton.querySelector('span');
    if (text.textContent !== (tracked ? 'Tracked' : 'Track thread')) text.textContent = tracked ? 'Tracked' : 'Track thread';
  }
  function mountNav() {
    const { root, chat } = context;
    const unread = !chat && root.querySelector('nav a[href*="filter=unread"]');
    if (!unread) { navLink?.remove(); navLink = null; return; }
    if (!navLink || navLink.parentElement !== unread.parentElement || navLink.previousElementSibling !== unread) {
      navLink?.remove();
      navLink = owned(make('a'));
      navLink.className = unread.className.replace(/\bMui-selected\b/g, '').trim();
      navLink.href = '/forum/threads?gcv=tracked';
      const label = make('p', 'Tracked threads', unread.querySelector('p')?.className || '');
      navLink.append(label);
      navLink.addEventListener('click', event => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate('/forum/threads?gcv=tracked');
      });
      unread.after(navLink);
    }
    const selected = new URLSearchParams(location.search).get('gcv') === 'tracked';
    navLink.classList.toggle('Mui-selected', selected);
    if (selected) navLink.setAttribute('aria-current', 'page');
    else navLink.removeAttribute('aria-current');
  }
  function mountPanel() {
    const { root, chat } = context;
    const params = new URLSearchParams(location.search);
    const dedicated = params.get('gcv') === 'tracked';
    const show = location.pathname === '/forum/threads' && (dedicated || (chat && params.get('filter') === 'unread'));
    const wrapper = show && (accountId || dedicated) && root.querySelector('.rdt_responsiveWrapper');
    const parent = wrapper?.parentElement;
    const entries = Object.values(state.threads).filter(item => item && data.key(item.categorySlug, item.slug))
      .sort((a, b) => String(b.lastPostAt).localeCompare(String(a.lastPostAt)));
    const nativePaths = chat && !dedicated && wrapper ? new Set([...wrapper.querySelectorAll('a[href]')].map(a => {
      try { return new URL(a.href, location.href).pathname; } catch (_) { return ''; }
    })) : new Set();
    const unseen = chat && !dedicated
      ? entries.filter(item => item.unread && !nativePaths.has('/forum/threads/' + data.key(item.categorySlug, item.slug))) : [];
    if (!parent || (chat && !dedicated && !unseen.length)) {
      panel?.remove(); panel = null; panelSignature = '';
      nativeList?.removeAttribute('data-gcv-tracker-list');
      nativeHeader?.removeAttribute('data-gcv-tracker-native-header');
      nativeList = nativeHeader = null;
      return;
    }
    if (nativeList && nativeList !== parent) nativeList.removeAttribute('data-gcv-tracker-list');
    if (nativeHeader) nativeHeader.removeAttribute('data-gcv-tracker-native-header');
    nativeList = nativeHeader = null;
    if (dedicated) {
      nativeList = parent;
      nativeList.setAttribute('data-gcv-tracker-list', '');
      const heading = parent.parentElement?.parentElement?.firstElementChild;
      if (heading && heading !== parent.parentElement && /Recent Threads|Unread Threads|My Threads/i.test(heading.textContent)) {
        nativeHeader = heading;
        nativeHeader.setAttribute('data-gcv-tracker-native-header', '');
      }
    }
    if (!panel || panel.parentElement !== parent) {
      panel?.remove();
      panel = owned(make('section', null, 'gcv-tracker-panel'));
      parent.insertBefore(panel, wrapper);
      panelSignature = '';
    }
    const signature = JSON.stringify([entries, state.notifications, chat, dedicated, !!accountId, !!token, [...nativePaths]]);
    if (signature === panelSignature) return;
    panelSignature = signature;
    if (dedicated && !accountId) {
      panel.replaceChildren(make('p', token ? 'Loading tracked threads…' : 'Sign in to view tracked threads.'));
      return;
    }
    const heading = make('h2', 'Tracked threads');
    const controls = make('div', null, 'gcv-tracker-controls');
    const toggle = action(state.notifications ? 'Notifications on' : 'Notifications off', () => {
      if (!state.notifications) requestPermission();
      change('notifications', { enabled: !state.notifications });
    });
    toggle.setAttribute('aria-pressed', String(state.notifications));
    controls.append(toggle, action('Check now', () => check(true).catch(() => notice('Could not check tracked threads.'))));
    const row = item => {
      const line = make('div', null, 'gcv-tracker-row');
      const href = '/forum/threads/' + data.key(item.categorySlug, item.slug);
      const link = make('a', item.title);
      link.href = href;
      if (item.unread) link.append(make('span', 'New', 'gcv-tracker-new'));
      link.addEventListener('click', async event => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (item.unread) await change('read', item);
        navigate(href);
      });
      line.append(link);
      if (item.unread) line.append(action('Mark read', () => change('read', item)));
      line.append(action('Untrack', () => change('untrack', item)));
      return line;
    };
    const children = [];
    if (chat && !dedicated) {
      if (unseen.length) children.push(heading);
      children.push(...unseen.map(row));
    } else {
      if (!chat) children.push(heading);
      children.push(controls);
      children.push(...entries.map(row));
      if (!entries.length) children.push(make('p', 'Track a thread from its header to see it here.'));
    }
    panel.replaceChildren(...children);
  }
  function render() {
    if (!context?.root) return;
    const thread = currentThread();
    mountHeader(thread);
    mountPanel();
    if (!token || !accountId) return;
    mountNav();
    const route = thread?.key || '';
    if (route !== lastReadRoute) {
      lastReadRoute = route;
      if (thread && state.threads[route]?.unread) change('read', thread);
    }
  }
  function sync(next) {
    context = next;
    const nextToken = next.host?.getAttribute('token') || '';
    if (!/^\/forum(?:\/|$)/.test(location.pathname) || !next.root) {
      clearUi();
      return;
    }
    if (nextToken !== token) { connect(nextToken); return; }
    render();
  }
  if (!isUserscript && api?.storage?.onChanged) api.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && accountId && changes[storeKey()]) accept(changes[storeKey()].newValue);
  });
  setInterval(() => check().catch(() => {}), interval);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && isUserscript) check().catch(() => {});
  });
  return { sync };
})
