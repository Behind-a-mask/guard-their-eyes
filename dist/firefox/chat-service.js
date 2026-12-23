const gcvTrackerData = (function createThreadTrackerData() {
  const endpoint = 'https://app.forum.app.guardyoureyes.com/graphql';
  const validSlug = value => typeof value === 'string' && /^[a-z0-9][a-z0-9_-]{0,180}$/i.test(value);
  const key = (categorySlug, slug) => validSlug(categorySlug) && validSlug(slug) ? categorySlug + '/' + slug : '';
  const url = (categorySlug, slug) => key(categorySlug, slug)
    ? 'https://app.guardyoureyes.com/forum/threads/' + key(categorySlug, slug) : '';
  const empty = () => ({ threads: {}, notifications: true, checkedAt: 0 });
  const normalize = value => ({
    threads: value?.threads && typeof value.threads === 'object' ? value.threads : {},
    notifications: value?.notifications !== false,
    checkedAt: Number(value?.checkedAt) || 0
  });
  async function account(request) {
    const result = await request('query GcvTrackerAccount { currentUser { id } }', {});
    if (!result?.data?.currentUser?.id || result.errors?.length) throw new Error('Sign in to track threads.');
    return String(result.data.currentUser.id);
  }
  async function thread(request, categorySlug, slug) {
    if (!key(categorySlug, slug)) throw new Error('Invalid thread.');
    const result = await request(
      'query GcvTrackerThread($categorySlug: String!, $slug: String!) { thread(categorySlug: $categorySlug, slug: $slug) { id title replyCount lastPostAt } }',
      { categorySlug, slug });
    const item = result?.data?.thread;
    if (!item || result.errors?.length || item.id == null) throw new Error('This thread could not be loaded.');
    return { id: String(item.id), categorySlug, slug, title: String(item.title || slug).slice(0, 250),
      replyCount: Number(item.replyCount) || 0, lastPostAt: String(item.lastPostAt || '') };
  }
  function add(state, snapshot) {
    const id = key(snapshot.categorySlug, snapshot.slug);
    if (!id) return;
    if (!state.threads[id]) state.threads[id] = { ...snapshot, unread: false };
  }
  function update(state, snapshot) {
    const id = key(snapshot.categorySlug, snapshot.slug);
    const previous = state.threads[id];
    if (!previous || previous.id !== snapshot.id) return false;
    const previousTime = Date.parse(previous.lastPostAt);
    const nextTime = Date.parse(snapshot.lastPostAt);
    const later = Number.isFinite(previousTime) && nextTime > previousTime;
    const increased = snapshot.replyCount > previous.replyCount;
    const changed = !!(later || increased);
    // A deleted post or a stale response must not move the baseline backwards.
    const lastPostAt = Number.isFinite(previousTime) && (!Number.isFinite(nextTime) || nextTime < previousTime)
      ? previous.lastPostAt : snapshot.lastPostAt || previous.lastPostAt;
    state.threads[id] = { ...previous, ...snapshot, lastPostAt,
      replyCount: Math.max(previous.replyCount || 0, snapshot.replyCount || 0), unread: previous.unread || changed };
    return changed;
  }
  async function check(state, request, onSnapshot) {
    const entries = Object.values(state.threads).filter(item => item && key(item.categorySlug, item.slug));
    // Limit simultaneous requests even for a long watch list.
    for (let i = 0; i < entries.length; i += 4) {
      await Promise.all(entries.slice(i, i + 4).map(async item => {
        try { await onSnapshot(await thread(request, item.categorySlug, item.slug)); }
        catch (_) { /* Keep the last known activity when a request fails. */ }
      }));
    }
  }
  return { endpoint, validSlug, key, url, empty, normalize, account, thread, add, update, check };
})();
// The extension worker makes the same read-only request as the GYE chat
// client. Only the forum content script may ask for conversation metadata.
const runtime = (globalThis.browser || globalThis.chrome).runtime;
const endpoint = 'https://api.chat.app.guardyoureyes.com/graphql';

runtime.onMessage.addListener((message, sender, respond) => {
  let origin = '';
  try {
    const url = new URL(sender.url);
    if (url.origin === 'https://app.guardyoureyes.com') origin = url.origin;
  } catch (_) { /* Reject messages without a forum URL. */ }
  const accountOnly = message?.type === 'gcv-chat-account';
  if (!origin || sender.id !== runtime.id || (!accountOnly && message?.type !== 'gcv-chat-conversations') ||
      typeof message.token !== 'string' || !message.token ||
      !Number.isSafeInteger(message.offset) || message.offset < 0 || message.offset > 100000 ||
      message.offset % 20 !== 0 || (accountOnly && message.offset !== 0)) return false;

  const query = accountOnly ? 'query ForumChatViewChatAccount { currentUser { id username } }'
    : `query MyConversations($limit: Int!, $offset: Int, $searchTerm: String) {
    myConversations(limit: $limit, offset: $offset, searchTerm: $searchTerm) {
      id type unreadMessageCount
      conversationToUser { isHidden }
      participants { id username }
    }
  }`;
  const variables = accountOnly ? undefined : { limit: 20, ...(message.offset > 0 ? { offset: message.offset } : {}) };
  fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', authorization: 'Bearer ' + message.token },
    body: JSON.stringify({ operationName: accountOnly ? 'ForumChatViewChatAccount' : 'MyConversations', query, variables }),
    credentials: 'omit',
    redirect: 'error',
    signal: AbortSignal.timeout(15000)
  }).then(async response => {
    if (!response.ok) return { ok: false, status: response.status };
    return { ok: true, data: await response.json() };
  }).then(respond, () => respond({ ok: false }));
  return true;
});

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
