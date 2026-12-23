const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const dataSource = read('src/thread-tracker-data.js');
const data = vm.runInNewContext(dataSource);
const initial = { id: '7', title: 'Sample', replyCount: 2, lastPostAt: '2026-01-01T12:00:00Z' };
const snapshot = () => ({ ...initial, categorySlug: 'break-free', slug: 'sample' });
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

test('tracking compares activity and preserves unread state across checks', async () => {
  const state = data.empty();
  data.add(state, snapshot());
  assert.equal(data.update(state, snapshot()), false);
  assert.equal(data.update(state, { ...snapshot(), replyCount: 3 }), true);
  data.add(state, snapshot());
  assert.equal(state.threads['break-free/sample'].unread, true);
  assert.equal(data.update(state, { ...snapshot(), replyCount: 3 }), false);
  assert.equal(state.threads['break-free/sample'].unread, true);
  assert.equal(data.update(state, { ...snapshot(), id: '8', replyCount: 20 }), false);
  assert.equal(data.update(state, { ...snapshot(), replyCount: 3, lastPostAt: '2026-01-02T12:00:00Z' }), true);
  state.threads['break-free/sample'].unread = false;
  assert.equal(data.update(state, snapshot()), false);
  assert.equal(data.update(state, { ...snapshot(), replyCount: 3, lastPostAt: '2026-01-02T12:00:00Z' }), false);
  assert.equal(data.key('../bad', 'sample'), '');
  assert.equal(data.url('break-free', 'sample'), 'https://app.guardyoureyes.com/forum/threads/break-free/sample');
  let calls = 0;
  await data.check(state, async () => {
    calls++;
    return { data: { thread: { ...initial, replyCount: 4 } } };
  }, item => { data.update(state, item); });
  assert.equal(calls, 1);
  assert.equal(state.threads['break-free/sample'].replyCount, 4);
});

function event() {
  const listeners = [];
  return { addListener: fn => listeners.push(fn), listeners };
}
function storage() {
  const values = {};
  return {
    async get(key) { return { [key]: structuredClone(values[key]) }; },
    async set(items) { Object.assign(values, structuredClone(items)); },
    async remove(key) { delete values[key]; }
  };
}
test('extension worker checks only the signed-in account and sends clickable notifications', async () => {
  const messages = event(), alarms = event(), clicked = event(), installed = event(), startup = event();
  const notices = [], tabs = [], requests = [];
  const api = {
    runtime: { id: 'extension', onMessage: messages, onInstalled: installed, onStartup: startup, getURL: file => 'extension://' + file },
    storage: { local: storage(), session: storage() },
    alarms: { onAlarm: alarms, get: async () => null, create: async () => {} },
    notifications: { onClicked: clicked, create: async (id, options) => notices.push({ id, options }), clear: async () => {} },
    tabs: { create: options => tabs.push(options) }
  };
  let thread = { ...initial };
  const context = {
    chrome: api, URL, AbortSignal, structuredClone,
    fetch: async (url, options) => {
      requests.push({ url, options });
      const query = JSON.parse(options.body).query;
      return { ok: true, json: async () => ({ data: query.includes('currentUser')
        ? { currentUser: { id: '42' } } : { thread } }) };
    }
  };
  vm.runInNewContext('const gcvTrackerData = ' + dataSource + ';\n' + read('src/thread-tracker-worker.js'), context);
  const receive = (action, fields = {}, sender = { id: 'extension', url: 'https://app.guardyoureyes.com/forum/threads' }) =>
    new Promise(resolve => {
      const handled = messages.listeners[0]({ type: 'gcv-thread-tracker', action, token: 'session', ...fields }, sender, resolve);
      if (!handled) resolve(null);
    });
  assert.equal(await receive('get', {}, { id: 'extension', url: 'https://example.com' }), null);
  assert.equal((await receive('get')).ok, false);
  assert.equal((await receive('session')).id, '42');
  assert.equal((await receive('track', snapshot())).ok, true);
  thread = { ...thread, replyCount: 3, lastPostAt: '2026-01-02T12:00:00Z' };
  const checked = await receive('check');
  assert.equal(checked.state.threads['break-free/sample'].unread, true);
  assert.equal(notices.length, 1);
  assert.equal(notices[0].options.iconUrl, 'extension://tracker-icon.png');
  clicked.listeners[0](notices[0].id);
  assert.equal(tabs[0].url, 'https://app.guardyoureyes.com/forum/threads/break-free/sample');
  await receive('read', snapshot());
  await receive('notifications', { enabled: false });
  thread = { ...thread, replyCount: 4 };
  await receive('check');
  assert.equal(notices.length, 1);
  assert.equal((await receive('get')).state.threads['break-free/sample'].unread, true);
  assert.equal((await receive('get', { token: 'other' })).ok, false);
  await receive('untrack', snapshot());
  assert.equal(Object.keys((await receive('get')).state.threads).length, 0);
  await receive('logout');
  assert.equal((await receive('get')).ok, false);
  assert.ok(requests.every(item => item.url === data.endpoint && item.options.headers.authorization === 'Bearer session'));
});

test('userscript exposes tracking in both layouts and shows updates under Chat Unread', async () => {
  const dom = new JSDOM('<!doctype html><body><forum-page token="session"></forum-page><header id="chat"></header></body>', {
    url: 'https://app.guardyoureyes.com/forum/threads/break-free/sample', runScripts: 'outside-only'
  });
  const w = dom.window;
  const host = w.document.querySelector('forum-page');
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<nav><a href="/forum/threads?filter=unread"><p>Unread Threads</p></a></nav>' +
    '<header><div><h1>Sample</h1></div></header>' +
    '<div class="paper"><div>Recent Threads</div><div><div><div class="rdt_responsiveWrapper"></div><div>Pages</div></div></div></div>';
  const paneHeader = w.document.querySelector('#chat');
  const values = {}, notices = [], routes = [];
  let thread = { ...initial };
  w.GM_getValue = (key, fallback) => values[key] ?? fallback;
  w.GM_setValue = (key, value) => { values[key] = value; };
  w.GM_notification = value => notices.push(value);
  w.GM_xmlhttpRequest = options => {
    const query = JSON.parse(options.data).query;
    w.setTimeout(() => options.onload({ status: 200, responseText: JSON.stringify({
      data: query.includes('currentUser') ? { currentUser: { id: 42 } } : { thread }
    }) }), 0);
  };
  try {
    const data = w.eval(dataSource);
    const factory = w.eval(read('src/thread-tracker.js'));
    const tracker = factory({ data, isUserscript: true, navigate: href => routes.push(href),
      getAccountId: async () => '42' });
    const sync = chat => tracker.sync({ host, root, chat, paneHeader });
    sync(false);
    await sleep(30);
    assert.ok(root.querySelector('nav a[href="?gcv=tracked"], nav a[href="/forum/threads?gcv=tracked"]'));
    root.querySelector('.gcv-tracker-toggle').click();
    await sleep(30);
    assert.equal(root.querySelector('.gcv-tracker-toggle').getAttribute('aria-pressed'), 'true');
    assert.equal(values['gcvTrackedThreads:42'].threads['break-free/sample'].unread, false);
    sync(true);
    assert.ok(paneHeader.querySelector('.gcv-tracker-toggle'));
    dom.reconfigure({ url: 'https://app.guardyoureyes.com/forum/threads?gcv=tracked' });
    sync(true);
    thread = { ...thread, replyCount: 3, lastPostAt: '2026-01-02T12:00:00Z' };
    [...root.querySelectorAll('.gcv-tracker-panel button')].find(button => button.textContent === 'Check now').click();
    await sleep(30);
    assert.equal(notices.length, 1);
    assert.ok(root.querySelector('[data-gcv-tracker-list]'));
    dom.reconfigure({ url: 'https://app.guardyoureyes.com/forum/threads?filter=unread' });
    sync(true);
    assert.equal(root.querySelector('.gcv-tracker-controls'), null);
    const link = root.querySelector('.gcv-tracker-row a');
    assert.ok(link.textContent.includes('New'));
    link.click();
    await sleep(30);
    assert.deepEqual(routes, ['/forum/threads/break-free/sample']);
    assert.equal(values['gcvTrackedThreads:42'].threads['break-free/sample'].unread, false);
    dom.reconfigure({ url: 'https://app.guardyoureyes.com/forum/threads?gcv=tracked' });
    sync(false);
    assert.ok(root.querySelector('[data-gcv-tracker-list]'));
    assert.ok(root.querySelector('nav a[aria-current="page"]'));
    [...root.querySelectorAll('.gcv-tracker-panel button')].find(button => button.textContent === 'Untrack').click();
    await sleep(20);
    assert.equal(Object.keys(values['gcvTrackedThreads:42'].threads).length, 0);
  } finally { dom.window.close(); }
});

test('built userscript mounts the tracker in the native and Chat thread headers', async () => {
  const dom = new JSDOM('<!doctype html><body><main><forum-page></forum-page></main></body>', {
    url: 'https://app.guardyoureyes.com/forum/threads/break-free/sample', runScripts: 'outside-only'
  });
  const w = dom.window, values = { settings: { enabled: false, theme: 'system' } };
  w.matchMedia = () => ({ matches: false, addEventListener() {} });
  w.GM_getValue = (key, fallback) => values[key] ?? fallback;
  w.GM_setValue = (key, value) => { values[key] = value; };
  w.fetch = async () => ({ ok: true, json: async () => ({ data: { currentUser: { id: 42, username: 'Morgan' } } }) });
  w.GM_xmlhttpRequest = options => {
    w.setTimeout(() => options.onload({ status: 200, responseText: JSON.stringify({ data: { thread: initial } }) }), 0);
  };
  w.eval(read('tests/shadow-fixture.js'));
  const host = w.document.querySelector('forum-page');
  host.setAttribute('token', 'session');
  try {
    w.eval(read('dist/chrome/chat-view.js'));
    await sleep(60);
    const root = host.shadowRoot;
    assert.ok(root.querySelector('nav a[href*="gcv=tracked"]'));
    const star = root.querySelector('header [data-gcv-tracker-ui].gcv-tracker-toggle');
    assert.ok(star);
    star.remove(); // Native React reconciliation can remove injected controls.
    await sleep(100);
    assert.ok(root.querySelector('header .gcv-tracker-toggle'));
    root.querySelector('.gcv-tracker-toggle').click();
    await sleep(60);
    assert.equal(root.querySelector('.gcv-tracker-toggle').getAttribute('aria-pressed'), 'true');
    assert.equal(w.document.querySelector('#gcv-restore'), null);
    const menu = w.document.createElement('div');
    menu.className = 'MenuSurface-paper';
    menu.innerHTML = '<a>Manage Account</a><a role="button">Log out</a>';
    w.document.body.append(menu);
    await sleep(40);
    menu.querySelector('[data-gcv-layout-switch]').click();
    await sleep(60);
    assert.equal(root.querySelector('nav a[href*="gcv=tracked"]'), null);
    assert.equal(w.document.querySelector('#gcv-shell .gcv-tracker-toggle').getAttribute('aria-pressed'), 'true');
  } finally { dom.window.close(); }
});

test('the native title row always contains the star, even before account lookup finishes', async () => {
  const dom = new JSDOM('<!doctype html><body><forum-page></forum-page></body>', {
    url: 'https://app.guardyoureyes.com/forum/threads/break-free/sample', runScripts: 'outside-only'
  });
  const w = dom.window, host = w.document.querySelector('forum-page'), root = host.attachShadow({ mode: 'open' });
  root.innerHTML = '<header><nav>Breadcrumbs</nav><div class="title-row"><div class="title-group"><h1>Sample</h1></div><div>Actions</div></div></header>';
  let resolveAccount;
  w.GM_getValue = (_, fallback) => fallback;
  w.GM_setValue = () => {};
  try {
    const tracker = w.eval(read('src/thread-tracker.js'))({
      data: w.eval(dataSource), isUserscript: true,
      getAccountId: () => new Promise(resolve => { resolveAccount = resolve; })
    });
    tracker.sync({ host, root, chat: false });
    assert.ok(root.querySelector('.title-row > .gcv-tracker-toggle').disabled);
    host.setAttribute('token', 'session');
    tracker.sync({ host, root, chat: false });
    assert.ok(root.querySelector('.title-row > .gcv-tracker-toggle').disabled);
    resolveAccount('42');
    await sleep(20);
    assert.equal(root.querySelector('.title-row > .gcv-tracker-toggle').disabled, false);
    assert.equal(root.querySelectorAll('.gcv-tracker-toggle').length, 1);
  } finally { dom.window.close(); }
});

test('Chat places Tracked threads in Shortcuts and selects only that entry', async () => {
  const dom = new JSDOM('<!doctype html><body><main><forum-page></forum-page></main></body>', {
    url: 'https://app.guardyoureyes.com/forum/threads?gcv=tracked', runScripts: 'outside-only'
  });
  const w = dom.window;
  w.matchMedia = () => ({ matches: false, addEventListener() {} });
  w.GM_getValue = (_, fallback) => fallback;
  w.GM_setValue = () => {};
  w.fetch = async () => ({ ok: true, json: async () => ({ data: { currentUser: { id: 42, username: 'Morgan' }, myConversations: [] } }) });
  w.eval(read('tests/shadow-fixture.js'));
  w.document.querySelector('forum-page').setAttribute('token', 'session');
  try {
    w.eval(read('dist/chrome/chat-view.js'));
    await sleep(100);
    const shortcuts = [...w.document.querySelectorAll('#gcv-rail details')].find(d => d.querySelector('summary')?.textContent === 'Shortcuts');
    assert.ok(shortcuts.querySelector('a[href="/forum/threads?gcv=tracked"][aria-current="page"]'));
    assert.equal(shortcuts.querySelectorAll('[aria-current="page"]').length, 1);
    assert.equal(w.document.querySelector('.gcv-list-heading').textContent, 'Tracked threads');
    assert.ok(w.document.querySelector('.gcv-unread-switch').hidden);
    assert.equal(w.document.querySelector('forum-page').shadowRoot.querySelector('.gcv-tracker-panel h2'), null);
  } finally { dom.window.close(); }
});
