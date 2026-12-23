// Appended to the extension background script after gcvTrackerData.
(function startThreadTrackerWorker() {
  const api = globalThis.browser || globalThis.chrome;
  if (!api?.storage || !api.runtime?.onMessage) return;
  const sessionKey = 'gcvTrackerSession';
  const alarmName = 'gcvThreadCheck';
  let volatileSession = null, queue = Promise.resolve(), checking = null;
  const serial = task => {
    const result = queue.then(task, task);
    queue = result.catch(() => {});
    return result;
  };
  async function session() {
    if (!api.storage.session) return volatileSession;
    return (await api.storage.session.get(sessionKey))[sessionKey] || null;
  }
  async function setSession(value) {
    volatileSession = value;
    if (api.storage.session) {
      if (value) await api.storage.session.set({ [sessionKey]: value });
      else await api.storage.session.remove(sessionKey);
    }
  }
  async function request(token, query, variables) {
    const response = await fetch(gcvTrackerData.endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json', authorization: 'Bearer ' + token },
      body: JSON.stringify({ query, variables }), credentials: 'omit', redirect: 'error',
      signal: AbortSignal.timeout(15000)
    });
    if (!response.ok) {
      const error = new Error('Forum request failed.');
      error.auth = response.status === 401 || response.status === 403;
      throw error;
    }
    const result = await response.json();
    if (result.errors?.some(e => e.extensions?.code === 'UNAUTHENTICATED')) {
      const error = new Error('Sign in again to check threads.');
      error.auth = true;
      throw error;
    }
    return result;
  }
  const storeKey = id => 'gcvTrackedThreads:' + id;
  async function load(id) {
    const key = storeKey(id);
    return gcvTrackerData.normalize((await api.storage.local.get(key))[key]);
  }
  async function save(id, state) { await api.storage.local.set({ [storeKey(id)]: state }); }
  function ensureAlarm() {
    if (api.alarms) Promise.resolve(api.alarms.get(alarmName)).then(found => {
      if (!found) return api.alarms.create(alarmName, { periodInMinutes: 5 });
    }).catch(() => {});
  }
  async function notify(item) {
    if (!api.notifications) return;
    const id = 'gcv-thread:' + encodeURIComponent(item.categorySlug + '/' + item.slug);
    try {
      await api.notifications.create(id, {
        type: 'basic', iconUrl: api.runtime.getURL('tracker-icon.png'),
        title: 'Tracked thread updated', message: 'A tracked GYE thread has new posts.'
      });
    } catch (_) { /* The in-app unread indicator still works. */ }
  }
  async function check() {
    if (checking) return checking;
    checking = (async () => {
      const current = await session();
      if (!current) return;
      const before = await load(current.id);
      const snapshots = [];
      await gcvTrackerData.check(before, async (query, variables) => {
        try { return await request(current.token, query, variables); }
        catch (error) {
          if (error.auth) await serial(async () => {
            if ((await session())?.token === current.token) await setSession(null);
          });
          throw error;
        }
      }, snapshot => { snapshots.push(snapshot); });
      const notices = await serial(async () => {
        if ((await session())?.token !== current.token) return [];
        const state = await load(current.id);
        const changed = snapshots.filter(snapshot => gcvTrackerData.update(state, snapshot));
        if (snapshots.length) await save(current.id, state);
        return state.notifications ? changed : [];
      });
      for (const item of notices) await notify(item);
    })().finally(() => { checking = null; });
    return checking;
  }
  async function handle(message) {
    if (message.action === 'session') {
      if (typeof message.token !== 'string' || !message.token) return { ok: false };
      const prior = await session();
      if (prior?.token === message.token) return { ok: true, id: prior.id };
      const id = await gcvTrackerData.account((q, v) => request(message.token, q, v));
      await serial(() => setSession({ token: message.token, id }));
      ensureAlarm();
      return { ok: true, id };
    }
    if (message.action === 'logout') {
      await serial(async () => {
        if ((await session())?.token === message.token) await setSession(null);
      });
      return { ok: true };
    }
    const current = await session();
    if (!current || current.token !== message.token) return { ok: false, error: 'Sign in to track threads.' };
    if (message.action === 'check') {
      await check();
      return { ok: true, state: await load(current.id) };
    }
    if (message.action === 'get') return { ok: true, state: await load(current.id), id: current.id };
    const key = gcvTrackerData.key(message.categorySlug, message.slug);
    let snapshot;
    if (message.action === 'track') {
      if (!key) return { ok: false, error: 'Invalid thread.' };
      snapshot = await gcvTrackerData.thread((q, v) => request(current.token, q, v), message.categorySlug, message.slug);
    }
    return serial(async () => {
      if ((await session())?.token !== current.token) return { ok: false, error: 'Sign in again.' };
      const state = await load(current.id);
      if (message.action === 'track') gcvTrackerData.add(state, snapshot);
      else if (message.action === 'untrack' && key) delete state.threads[key];
      else if (message.action === 'read' && key && state.threads[key]) state.threads[key].unread = false;
      else if (message.action === 'notifications' && typeof message.enabled === 'boolean') state.notifications = message.enabled;
      else return { ok: false, error: 'Invalid action.' };
      await save(current.id, state);
      return { ok: true, state };
    });
  }
  api.runtime.onMessage.addListener((message, sender, respond) => {
    if (message?.type !== 'gcv-thread-tracker' || sender.id !== api.runtime.id) return false;
    try {
      if (new URL(sender.url).origin !== 'https://app.guardyoureyes.com') return false;
    } catch (_) { return false; }
    handle(message).then(respond, () => respond({ ok: false, error: 'Thread tracking could not be updated. Try signing in again.' }));
    return true;
  });
  api.alarms?.onAlarm.addListener(alarm => { if (alarm.name === alarmName) check().catch(() => {}); });
  api.runtime.onInstalled?.addListener(ensureAlarm);
  api.runtime.onStartup?.addListener(ensureAlarm);
  api.notifications?.onClicked.addListener(id => {
    if (!id.startsWith('gcv-thread:')) return;
    try {
      const [category, slug] = decodeURIComponent(id.slice('gcv-thread:'.length)).split('/');
      const url = gcvTrackerData.url(category, slug);
      if (url) api.tabs.create({ url });
      api.notifications.clear(id);
    } catch (_) { /* Ignore invalid notification IDs. */ }
  });
  ensureAlarm();
})();
