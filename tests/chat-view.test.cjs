const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const fixture = read('tests/fixture.html');
const css = ['src/chat-reference.css', 'src/chat-view.css', 'src/chat-details.css', 'src/material-icons.css', 'src/chat-refinement.css', 'src/chat-polish.css', 'src/chat-detail-pass.css', 'src/chat-fidelity.css', 'src/chat-conversation.css', 'src/chat-components.css', 'src/chat-live-details.css', 'src/chat-stability.css', 'src/chat-artwork.css', 'src/chat-prepaint.css', 'src/thread-tracker.css'].map(read).join('\n');
const documentCss = read('src/roboto-font.css') + '\n' + css;
const source = read('src/chat-view.js');
const code = read('dist/chrome/chat-view.js');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function setup(route = '/forum/threads', initial = {}) {
  const dom = new JSDOM(fixture, {
    url: 'https://app.guardyoureyes.com' + route,
    runScripts: 'outside-only'
  });
  const w = dom.window;
  const values = { ...initial };
  w.matchMedia = query => ({
    matches: query.includes('prefers-color-scheme') && !!initial.systemDark,
    addEventListener() {}
  });
  w.GM_getValue = (key, fallback) => values[key] ?? fallback;
  w.GM_setValue = (key, value) => { values[key] = value; };
  const style = w.document.createElement('style');
  style.textContent = documentCss;
  w.document.head.append(style);
  w.eval(read('tests/fixture.js'));
  w.eval(code);
  return { dom, w, values };
}

function openNativeAccountMenu(w) {
  const menu = w.document.createElement('div');
  menu.className = 'MuiPaper-root MenuSurface-paper';
  menu.innerHTML = '<a>Manage Account</a><div class="native-menu-rows">' +
    '<a class="MuiButtonBase-root native-row" href="/journal"><div class="MuiPaper-root"><svg class="MuiSvgIcon-root"></svg><p>Journal</p><svg class="MuiSvgIcon-root"></svg></div></a>' +
    '<a role="button">Log out</a>' +
    '<label class="MuiFormControlLabel-root native-switch"><span class="MuiSwitch-root"><span class="MuiSwitch-switchBase">' +
    '<input class="MuiSwitch-input" type="checkbox" id="native-tracker"><span class="MuiSwitch-thumb"></span></span><span class="MuiSwitch-track"></span></span>' +
    '<span class="MuiFormControlLabel-label"><div><svg class="MuiSvgIcon-root"></svg><p class="MuiTypography-body2">Tracker view</p>' +
    '<p class="MuiTypography-body2">Switch tracker view</p></div></span></label></div>';
  w.document.body.append(menu);
  return menu;
}

test('renders a scoped Chat sidebar and marks native views', () => {
  const { dom, w } = setup();
  try {
    const d = w.document;
    // The real forum places navigation outside the main landmark.
    assert.equal(d.querySelector('nav').closest('main'), null);
    assert.ok(d.documentElement.hasAttribute('data-gcv-active'));
    assert.equal(d.documentElement.dataset.gcvTheme, 'light');
    assert.equal(d.querySelectorAll('#gcv-rail details').length, 3);
    assert.equal(d.querySelector('#gcv-rail [aria-current="page"]').textContent.trim(), 'Home');
    assert.ok(d.querySelector('[data-gcv-row]'));
    assert.ok(d.querySelector('[data-gcv-message]'));
    assert.ok(d.querySelector('[data-gcv-native-nav]'));
  } finally { dom.window.close(); }
});

test('theme choices persist and the native account menu restores Chat view', async () => {
  const { dom, w, values } = setup('/forum/threads', { systemDark: true });
  try {
    const d = w.document;
    assert.equal(d.documentElement.dataset.gcvTheme, 'dark');
    d.querySelector('[aria-label="Settings"]').click();
    d.querySelector('[data-theme="light"]').click();
    assert.equal(d.documentElement.dataset.gcvTheme, 'light');
    assert.equal(values.settings.theme, 'light');
    d.querySelector('[aria-label="Show original forum"]').click();
    assert.equal(d.querySelector('#gcv-shell'), null);
    assert.ok(!d.documentElement.hasAttribute('data-gcv-active'));
    assert.equal(d.querySelector('[data-gcv-native-nav]'), null);
    assert.equal(d.querySelector('#gcv-restore'), null);
    const menu = openNativeAccountMenu(w);
    await sleep(30);
    menu.querySelector('[data-gcv-layout-switch]').click();
    assert.ok(d.querySelector('#gcv-shell'));
    assert.equal(values.settings.enabled, true);
  } finally { dom.window.close(); }
});

test('does not restyle unrelated pages', () => {
  const { dom, w } = setup('/dashboard');
  try {
    assert.equal(w.document.querySelector('#gcv-shell'), null);
    assert.ok(!w.document.documentElement.hasAttribute('data-gcv-active'));
  } finally { dom.window.close(); }
});

test('starts without native navigation and integrates when it mounts', async () => {
  const { dom, w } = setup();
  try {
    const d = w.document;
    const nav = d.querySelector('nav');
    const parent = nav.parentElement;
    nav.remove();
    await sleep(180);
    assert.ok(d.documentElement.hasAttribute('data-gcv-active'));
    assert.ok(d.querySelector('#gcv-shell'));
    assert.ok(d.querySelector('#gcv-rail a[href="/forum/threads"]'));
    assert.equal(d.querySelector('[data-gcv-native-nav]'), null);
    parent.append(nav);
    await sleep(180);
    assert.ok(d.documentElement.hasAttribute('data-gcv-active'));
    assert.ok(d.querySelector('[data-gcv-native-nav]'));
    assert.equal(d.querySelector('#gcv-status'), null);
  } finally { dom.window.close(); }
});

test('search is forwarded to the native search field and submit button', async () => {
  const { dom, w } = setup();
  try {
    const d = w.document;
    const input = d.querySelector('#gcv-shell input');
    input.value = 'example query';
    d.querySelector('.gcv-search').dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
    await sleep(350);
    assert.equal(w.location.pathname, '/forum/search');
    assert.equal(d.querySelector('input[placeholder="Search threads and posts..."]').value, 'example query');
  } finally { dom.window.close(); }
});

test('generated userscript and extension manifests use the same source', () => {
  const user = read('forum-chat-view.user.js');
  assert.match(user, /@match\s+https:\/\/app\.guardyoureyes\.com\/\*/);
  assert.match(user, /@run-at\s+document-start/);
  assert.match(user, /GM_addStyle\(/);
  assert.ok(user.includes(code));
  const shadowCss = css.replace(/html((?:\[[^\]]+\])+)/g, ':host($1)');
  const artwork = Object.fromEntries(['chat-light', 'chat-dark']
    .map(name => [name, 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'third-party/google-chat-artwork', name + '.png')).toString('base64')]));
  artwork['chat-favicon'] = 'data:image/png;base64,' +
    fs.readFileSync(path.join(root, 'third-party/google-chat-artwork/chat-favicon.png')).toString('base64');
  assert.equal(code, source.replace("/* @gcv-shadow-css */ ''", () => JSON.stringify(shadowCss))
    .replace("/* @gcv-direct-css */ ''", () => JSON.stringify(read('src/chat-direct.css')))
    .replace('/* @gcv-artwork */ {}', () => JSON.stringify(artwork))
    .replace('/* @gcv-gye-menu-icons */ {}', () => JSON.stringify(JSON.parse(read('src/gye-menu-icons.json'))))
    .replace('/* @gcv-tracker-data */ null', () => read('src/thread-tracker-data.js').trim())
    .replace('/* @gcv-thread-tracker */ null', () => read('src/thread-tracker.js').trim()));
  assert.ok(user.includes('@version      ' + JSON.parse(read('package.json')).version));
  for (const browser of ['chrome', 'firefox']) {
    const manifest = JSON.parse(read('dist/' + browser + '/manifest.json'));
    assert.equal(manifest.manifest_version, 3);
    assert.equal(manifest.content_scripts[0].run_at, 'document_start');
    assert.equal(read('dist/' + browser + '/chat-view.js'), code);
    assert.equal(read('dist/' + browser + '/chat-view.css'), documentCss);
    assert.equal(read('dist/' + browser + '/chat-service.js'),
      'const gcvTrackerData = ' + read('src/thread-tracker-data.js').trim() + ';\n' +
      read('src/chat-service.js') + '\n' + read('src/thread-tracker-worker.js'));
  }
});

test('generated userscript starts without a recognized layout or working GM_addStyle', () => {
  const dom = new JSDOM('<!doctype html><html><head></head><body><div id="root"><main>Forum content</main></div></body></html>', {
    url: 'https://app.guardyoureyes.com/forum/threads', runScripts: 'outside-only'
  });
  const w = dom.window;
  const values = {};
  w.matchMedia = () => ({ matches: false, addEventListener() {} });
  w.GM_getValue = (key, fallback) => values[key] ?? fallback;
  w.GM_setValue = (key, value) => { values[key] = value; };
  w.GM_addStyle = () => { throw new Error('Style API unavailable'); };
  w.console.warn = () => {};
  try {
    w.eval(read('forum-chat-view.user.js'));
    const d = w.document;
    assert.ok(d.querySelector('style'));
    assert.equal(d.querySelector('#gcv-shell').dataset.gcvVersion, '0.14.18');
    assert.ok(d.querySelector('main[data-gcv-page]'));
    assert.ok(d.querySelector('main').textContent.includes('Forum content'));
    assert.equal(d.querySelector('#gcv-status'), null);
  } finally { dom.window.close(); }
});

test('styles the actual forum shadow root and restores it with the theme', async () => {
  const dom = new JSDOM('<!doctype html><html><head></head><body><header class="MuiAppBar-root"></header><div id="root"><main><forum-page></forum-page></main></div></body></html>', {
    url: 'https://app.guardyoureyes.com/forum/threads', runScripts: 'outside-only'
  });
  const w = dom.window;
  w.matchMedia = () => ({ matches: false, addEventListener() {} });
  w.GM_getValue = (_, fallback) => fallback;
  w.GM_setValue = () => {};
  const host = w.document.querySelector('forum-page');
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = '<div style="display:grid;grid-template-columns:250px 1fr"><div><nav><a href="/forum/threads">Recent Threads</a><a href="/forum/search">Search</a><a href="/forum/categories/example">Example</a><button>Create New Thread</button></nav></div><div><div role="table"><div role="row" id="row-1"><div role="cell" id="cell-Threads-1"><a href="/forum/threads/example">Conversation</a></div></div></div></div></div>';
  try {
    w.eval(read('forum-chat-view.user.js'));
    assert.equal(host.dataset.gcvTheme, 'light');
    assert.ok(host.hasAttribute('data-gcv-active'));
    assert.ok(shadow.querySelector('[data-gcv-layout]'));
    assert.ok(shadow.querySelector('[data-gcv-native-nav]'));
    assert.ok(shadow.querySelector('[data-gcv-row]'));
    assert.match(shadow.querySelector('[data-gcv-styles]').textContent, /:host\(\[data-gcv-active\]\)/);
    assert.ok(w.document.querySelector('#gcv-rail a[href="/forum/categories/example"]'));
    w.document.querySelector('[aria-label="Settings"]').click();
    w.document.querySelector('[data-theme="dark"]').click();
    assert.equal(host.dataset.gcvTheme, 'dark');
    w.document.querySelector('[aria-label="Show original forum"]').click();
    assert.ok(!host.hasAttribute('data-gcv-active'));
    assert.equal(shadow.querySelector('[data-gcv-native-nav]'), null);
  } finally { dom.window.close(); }
});

test('detects a shadow root attached after the userscript starts', async () => {
  const dom = new JSDOM('<!doctype html><html><head></head><body><main><forum-page></forum-page></main></body></html>', {
    url: 'https://app.guardyoureyes.com/forum/threads', runScripts: 'outside-only'
  });
  const w = dom.window;
  w.matchMedia = () => ({ matches: false, addEventListener() {} });
  w.GM_getValue = (_, fallback) => fallback;
  w.GM_setValue = () => {};
  try {
    w.eval(read('forum-chat-view.user.js'));
    const host = w.document.querySelector('forum-page');
    const shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = '<div style="display:grid"><div><nav><a href="/forum/threads">Recent Threads</a><a href="/forum/search">Search</a></nav></div><div><section><div class="PostContent-root">Message</div><button>Reply</button></section></div></div>';
    await sleep(1300);
    assert.ok(shadow.querySelector('[data-gcv-styles]'));
    assert.ok(shadow.querySelector('[data-gcv-native-nav]'));
    assert.ok(shadow.querySelector('[data-gcv-message]'));
  } finally { dom.window.close(); }
});

test('generated userscript reports a startup failure visibly', () => {
  const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
    url: 'https://app.guardyoureyes.com/forum/threads', runScripts: 'outside-only'
  });
  const w = dom.window;
  w.matchMedia = () => { throw new Error('Unavailable'); };
  w.console.error = () => {};
  try {
    w.eval(read('forum-chat-view.user.js'));
    assert.ok(w.document.body.textContent.includes(require('../package.json').version + ' could not start'));
  } finally { dom.window.close(); }
});

function shadowView(route, beforeEval = () => {}) {
  const dom = new JSDOM('<!doctype html><html><head></head><body><main><forum-page></forum-page></main></body></html>', {
    url: 'https://app.guardyoureyes.com' + route, runScripts: 'outside-only'
  });
  const w = dom.window;
  const values = {};
  w.matchMedia = () => ({ matches: false, addEventListener() {} });
  w.GM_getValue = (key, fallback) => values[key] ?? fallback;
  w.GM_setValue = (key, value) => { values[key] = value; };
  w.eval(read('tests/shadow-fixture.js'));
  const host = w.document.querySelector('forum-page');
  host.setAttribute('token', 'fixture-session');
  w.fetch = async () => ({ ok: true, json: async () => ({ data: { currentUser: { id: 42, username: 'Morgan' } } }) });
  const shadow = host.shadowRoot;
  shadow.querySelector('.layout').style.display = 'grid';
  const grid = shadow.querySelector('.support-grid');
  if (grid) grid.style.display = 'grid';
  beforeEval(w);
  w.eval(code);
  return { dom, w, host, shadow, values };
}

test('identifies the signed-in author on any thread and follows account changes', async () => {
  const requests = [];
  const { dom, host, shadow } = shadowView('/forum/threads/example', w => {
    w.fetch = (url, options) => url.includes('api.chat.app.guardyoureyes.com')
      ? Promise.resolve({ ok: true, json: async () => ({ data: { currentUser: { id: 42 }, myConversations: [] } }) })
      : new Promise(resolve => requests.push({ url, options, resolve }));
  });
  const respond = (request, id, username) => request.resolve({
    ok: true, json: async () => ({ data: { currentUser: { id, username } } })
  });
  const refresh = () => shadow.append(shadow.ownerDocument.createElement('span'));
  try {
    assert.equal(requests.length, 1);
    assert.equal(requests[0].url, 'https://app.forum.app.guardyoureyes.com/graphql');
    assert.equal(requests[0].options.headers.authorization, 'Bearer fixture-session');
    assert.match(JSON.parse(requests[0].options.body).query, /currentUser\s*\{\s*id username\s*\}/);
    assert.equal(shadow.querySelectorAll('[data-gcv-mine]').length, 0);
    host.setAttribute('token', 'new-session');
    refresh();
    await sleep(180);
    assert.equal(requests.length, 2);
    respond(requests[1], 1, 'Alex');
    respond(requests[0], 42, 'Morgan'); // The older response must be ignored.
    await sleep(180);
    const messages = [...shadow.querySelectorAll('[data-gcv-message]')];
    assert.deepEqual(messages.map(n => n.hasAttribute('data-gcv-mine')), [true, false, true]);
    host.removeAttribute('token');
    refresh();
    await sleep(180);
    assert.equal(shadow.querySelectorAll('[data-gcv-mine]').length, 0);
  } finally { dom.window.close(); }
});

test('does not mistake a reply recipient or a same-name different ID for the author', async () => {
  const { dom, shadow } = shadowView('/forum/threads/example');
  try {
    await sleep(150);
    const messages = [...shadow.querySelectorAll('[data-gcv-message]')];
    const recipient = messages[1].querySelector('[data-gcv-reply-reference] .Button-label p');
    recipient.textContent = 'Morgan';
    const firstAuthor = messages[0].querySelector('[data-gcv-author-identity] a');
    firstAuthor.textContent = 'Morgan'; // ID 1 belongs to someone else.
    shadow.append(shadow.ownerDocument.createElement('span'));
    await sleep(150);
    assert.deepEqual(messages.map(n => n.hasAttribute('data-gcv-mine')), [false, true, false]);
    messages[1].querySelector('[data-gcv-author-identity] a').textContent = 'Alex';
    messages[1].querySelector('[data-gcv-author-identity] a').setAttribute('href', '/forum/users/1');
    shadow.append(shadow.ownerDocument.createElement('span'));
    await sleep(150);
    assert.equal(shadow.querySelectorAll('[data-gcv-mine]').length, 0);
  } finally { dom.window.close(); }
});

test('maps thread messages, details and the native reply editor', async () => {
  const { dom, w, host, shadow } = shadowView('/forum/threads/example');
  try {
    await sleep(150);
    const d = w.document;
    assert.equal(d.querySelector('.gcv-pane-title').textContent, 'Sample conversation');
    assert.ok(shadow.querySelector('button[data-gcv-thread-more]'));
    assert.equal(shadow.querySelectorAll('[data-gcv-structured]').length, 3);
    assert.ok(shadow.querySelector('[data-gcv-mine] .PostContent-root'));
    assert.ok(shadow.querySelector('[data-gcv-thread-subheader]'));
    const reply = shadow.querySelector('[data-gcv-reply-reference]');
    assert.equal(reply.textContent, 'Alex');
    assert.equal(reply.parentElement.querySelector('[data-gcv-author-identity] a').textContent, 'Morgan');
    assert.ok(reply.closest('[data-gcv-message]').hasAttribute('data-gcv-mine'));
    assert.ok(shadow.querySelector('[data-gcv-support-grid] [data-gcv-support]'));
    assert.equal(shadow.querySelector('section[data-gcv-support-grid]'), null);
    d.querySelector('[aria-label="Show thread navigation"]').click();
    assert.ok(host.hasAttribute('data-gcv-details-open'));
    d.querySelector('.gcv-compose-entry').click();
    await sleep(200);
    assert.ok(host.hasAttribute('data-gcv-composing'));
    const panel = shadow.querySelector('[data-gcv-composer]');
    assert.ok(panel.querySelector('.tiptap'));
    assert.equal(panel.querySelector('[data-gcv-compose-send]').textContent, 'Reply');
    assert.equal(panel.querySelector('[data-gcv-compose-cancel]').textContent, 'Cancel');
    assert.equal(panel.querySelector('[data-gcv-compose-draft]').textContent, 'Save as a draft');
    assert.ok(panel.querySelector('[data-gcv-editor-toolbar]'));
    assert.ok(panel.querySelector('[data-gcv-editor-frame]'));
    const format = d.querySelector('[aria-label="Formatting tools"]');
    format.click();
    assert.ok(host.hasAttribute('data-gcv-tools-open'));
    assert.equal(format.getAttribute('aria-pressed'), 'true');
    format.click();
    assert.ok(!host.hasAttribute('data-gcv-tools-open'));
    panel.querySelector('header button').click();
    assert.ok(panel.hasAttribute('data-gcv-expanded'));
    assert.ok(host.hasAttribute('data-gcv-composer-expanded'));
    panel.querySelector('.cancel').click();
    await sleep(200);
    assert.ok(!host.hasAttribute('data-gcv-composing'));
    assert.ok(!host.hasAttribute('data-gcv-composer-expanded'));
    assert.equal(shadow.querySelectorAll('[data-gcv-structured]').length, 3);
    assert.ok(shadow.querySelector('[data-gcv-support]'));
    d.querySelector('[aria-label="Search in conversation"]').click();
    const input = d.querySelector('#gcv-thread-search input');
    input.value = 'sample message';
    input.dispatchEvent(new w.Event('input', { bubbles: true }));
    assert.equal(d.querySelector('.gcv-thread-search-count').textContent, '1 of 2 messages');
    assert.ok(shadow.querySelector('[data-gcv-search-current]'));
    d.querySelector('[aria-label="Next matching message"]').click();
    assert.equal(d.querySelector('.gcv-thread-search-count').textContent, '2 of 2 messages');
    input.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    assert.equal(shadow.querySelector('[data-gcv-search-current]'), null);
    assert.ok(!host.hasAttribute('data-gcv-thread-search'));
  } finally { dom.window.close(); }
});

test('maps the home information and post list details', async () => {
  const home = shadowView('/forum/threads');
  const posts = shadowView('/forum/posts?filter=mine');
  try {
    await sleep(150);
    assert.ok(home.shadow.querySelector('[data-gcv-welcome]'));
    let opened = 0;
    const row = home.shadow.querySelector('[data-gcv-row]');
    assert.ok(home.shadow.querySelector('[data-gcv-list-panel] .rdt_pagination'));
    assert.ok(row.querySelector('[data-gcv-list-tools] button'));
    assert.match(row.querySelector('[data-gcv-thread-cell]').dataset.gcvColor, /^[0-5]$/);
    assert.equal(row.querySelector('[data-gcv-thread-cell]').dataset.gcvInitial, 'S');
    assert.equal(row.querySelector('[data-gcv-thread-cell]').dataset.gcvPreview, 'Example space · 12 replies');
    assert.ok(home.shadow.querySelector('[data-gcv-list-frame]'));
    row.querySelector('a').addEventListener('click', event => {
      event.preventDefault();
      opened++;
    });
    row.querySelector('[id^="cell-Replies-"]').click();
    assert.equal(opened, 1);
    const d = home.w.document;
    assert.ok(home.shadow.querySelector('[data-gcv-thread-list]'));
    assert.equal(d.querySelector('.gcv-list-heading').textContent, 'Today');
    assert.equal(d.querySelector('.gcv-pane-header').hidden, true);
    assert.equal(d.querySelector('[role="switch"]').getAttribute('aria-checked'), 'false');
    const filters = d.querySelector('[aria-label="Thread filters"]');
    filters.click();
    assert.ok(home.host.hasAttribute('data-gcv-list-filters'));
    assert.equal(filters.getAttribute('aria-expanded'), 'true');
    home.w.document.querySelector('[aria-label="Show forum information"]').click();
    assert.ok(home.host.hasAttribute('data-gcv-details-open'));
    filters.click();
    assert.ok(!home.host.hasAttribute('data-gcv-list-filters'));
    assert.ok(!home.host.hasAttribute('data-gcv-details-open'));
    assert.equal(posts.w.document.querySelector('.gcv-pane-title').textContent, 'My posts');
    assert.equal(posts.shadow.querySelectorAll('[data-gcv-mine]').length, 2);
    assert.ok(posts.shadow.querySelector('[data-gcv-support]'));
  } finally {
    home.dom.window.close();
    posts.dom.window.close();
  }
});

test('uses the full-width list header for unread and category thread listings', () => {
  const unread = shadowView('/forum/threads?filter=unread');
  const category = shadowView('/forum/categories/example');
  try {
    const d = unread.w.document;
    const toggle = d.querySelector('[role="switch"]');
    assert.equal(d.querySelector('.gcv-list-heading').textContent, 'Unread threads');
    assert.equal(toggle.getAttribute('aria-checked'), 'true');
    let homeClicked = false;
    unread.shadow.querySelector('nav a[href="/forum/threads"]').addEventListener('click', event => {
      event.preventDefault();
      homeClicked = true;
    });
    toggle.click();
    assert.ok(homeClicked);
    assert.ok(category.shadow.querySelector('[data-gcv-thread-list]'));
    assert.equal(category.w.document.querySelector('.gcv-list-header').hidden, false);
    assert.equal(category.w.document.querySelector('[role="switch"]').hidden, true);
    assert.equal(category.w.document.querySelector('.gcv-pane-header').hidden, true);
    assert.equal(category.w.document.querySelector('.gcv-list-heading').textContent, 'Example space');
    assert.ok(category.shadow.querySelector('[data-gcv-filterbar]'));
    assert.ok(category.shadow.querySelector('[data-gcv-list-breadcrumb]'));
    assert.equal(category.shadow.querySelector('[data-gcv-thread-cell]').dataset.gcvPreview, '12 replies');
  } finally {
    unread.dom.window.close();
    category.dom.window.close();
  }
});

test('groups nearby messages from the same author and keeps native actions separate', async () => {
  const { dom, shadow } = shadowView('/forum/threads/example');
  try {
    const messages = [...shadow.querySelectorAll('[data-gcv-message]')];
    messages[0].querySelector('[data-gcv-author-time]').textContent = '2 minutes ago';
    messages[1].querySelector('[data-gcv-author-identity] a').textContent = 'Alex';
    messages[1].querySelector('[data-gcv-author-identity] a').setAttribute('href', '/forum/users/1');
    messages[1].querySelector('[data-gcv-author-time]').textContent = '1 minute ago';
    const actions = messages[0].querySelector('[data-gcv-actions]');
    const wrapper = shadow.ownerDocument.createElement('div');
    actions.replaceWith(wrapper);
    const summary = shadow.ownerDocument.createElement('p');
    summary.textContent = 'The following users liked this post: Morgan';
    wrapper.append(summary, actions);
    await sleep(200);
    assert.ok(messages[1].hasAttribute('data-gcv-continuation'));
    assert.ok(messages[0].hasAttribute('data-gcv-continues'));
    assert.ok(!messages[1].hasAttribute('data-gcv-mine'));
    assert.ok(summary.hasAttribute('data-gcv-reactions'));
    assert.equal(summary.dataset.gcvReactionText, 'Morgan');
    assert.ok(wrapper.hasAttribute('data-gcv-action-wrap'));
    assert.ok(actions.hasAttribute('data-gcv-actions'));
  } finally { dom.window.close(); }
});

test('keeps singular and plural reaction summaries outside the native message grid columns', async () => {
  const { dom, shadow } = shadowView('/forum/threads/example');
  try {
    const messages = [...shadow.querySelectorAll('[data-gcv-message]')];
    const summary = messages[0].querySelector('[data-gcv-reactions]');
    assert.match(summary.textContent, /^The following user liked this post/);
    assert.ok(summary.querySelector('a[href="/forum/users/morgan"]'));
    assert.ok(summary.closest('[data-gcv-action-wrap]'));
    summary.innerHTML = 'The following users liked this post: <a href="/forum/users/one">One</a>, <a href="/forum/users/two">Two</a>';
    await sleep(200);
    assert.ok(summary.hasAttribute('data-gcv-reactions'));
    assert.equal(summary.dataset.gcvReactionCount, '2');
    assert.equal(summary.querySelectorAll('a').length, 2);
    assert.ok(messages[0].querySelector('[data-gcv-action-kind="like"]'));
  } finally { dom.window.close(); }
});

test('groups home rows by activity date without reordering or grouping a top sort', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads');
  try {
    const rows = [...shadow.querySelectorAll('[data-gcv-row]')];
    assert.equal(w.document.querySelector('.gcv-list-heading').textContent, 'Today');
    assert.equal(rows[0].dataset.gcvGroupStart, 'Today');
    const earlier = rows.find(row => row.dataset.gcvGroupStart === 'Earlier');
    assert.ok(earlier);
    assert.ok(earlier.previousElementSibling.hasAttribute('data-gcv-group-end'));
    assert.ok(rows.at(-1).hasAttribute('data-gcv-group-last'));
    const top = shadow.querySelector('[role="tab"]:last-child');
    top.setAttribute('aria-selected', 'true');
    w.dispatchEvent(new w.PopStateEvent('popstate'));
    await sleep(200);
    assert.equal(w.document.querySelector('.gcv-list-heading').textContent, 'Recent threads');
    assert.equal(shadow.querySelector('[data-gcv-group-start]'), null);
    assert.deepEqual([...shadow.querySelectorAll('[data-gcv-row]')], rows);
  } finally { dom.window.close(); }
});

test('maps native message controls and quote headings without replacing their actions', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads/example');
  try {
    const first = shadow.querySelector('[data-gcv-message]');
    const actions = [...first.querySelectorAll('[data-gcv-action-kind]')];
    assert.deepEqual(actions.map(n => n.dataset.gcvActionKind).sort(),
      ['like', 'link', 'quote', 'replies', 'reply', 'report']);
    let clicked = 0;
    first.querySelector('[data-gcv-action-kind="like"]').addEventListener('click', () => clicked++);
    first.querySelector('[data-gcv-action-kind="like"]').click();
    assert.equal(clicked, 1);
    assert.ok(first.querySelector('[data-gcv-reactions]'));
    const quote = shadow.querySelector('[data-gcv-quote-author]');
    assert.equal(quote.dataset.gcvQuoteAuthor, 'Alex');
    assert.match(quote.textContent, /Dec 16, 2026/);
    w.document.querySelector('[aria-label="Settings"]').click();
    w.document.querySelector('[aria-label="Show original forum"]').click();
    assert.equal(shadow.querySelector('[data-gcv-action-kind]'), null);
    assert.equal(shadow.querySelector('[data-gcv-quote-author]'), null);
  } finally { dom.window.close(); }
});

test('delegates the Chat message toolbar and its menu to the native actions', () => {
  const { dom, w, shadow } = shadowView('/forum/threads/example');
  try {
    const message = shadow.querySelector('[data-gcv-message]');
    const tools = message.querySelector('[data-gcv-message-tools]');
    assert.ok(message.hasAttribute('data-gcv-tools-ready'));
    assert.ok(tools);
    const calls = [];
    for (const kind of ['like', 'reply', 'quote', 'link', 'report', 'replies']) {
      message.querySelector(`[data-gcv-actions] [data-gcv-action-kind="${kind}"]`)
        .addEventListener('click', () => calls.push(kind));
    }
    tools.querySelector('[data-gcv-proxy-kind="like"]').click();
    tools.querySelector('[data-gcv-proxy-kind="reply"]').click();
    tools.querySelector('[data-gcv-proxy-kind="quote"]').click();
    message.querySelector('[data-gcv-message-reply]').click();
    const trigger = tools.querySelector('[data-gcv-proxy-kind="more"]');
    const menu = tools.querySelector('[data-gcv-message-menu]');
    trigger.click();
    assert.equal(menu.hidden, false);
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');
    menu.querySelector('[aria-label="Copy link"]').click();
    assert.equal(menu.hidden, true);
    trigger.click();
    menu.querySelector('[aria-label="Report"]').dispatchEvent(new w.KeyboardEvent('keydown', {
      key: 'Escape', bubbles: true, composed: true
    }));
    assert.equal(menu.hidden, true);
    assert.equal(trigger.getAttribute('aria-expanded'), 'false');
    assert.deepEqual(calls, ['like', 'reply', 'quote', 'replies', 'link']);
    trigger.click();
    w.document.body.click();
    assert.equal(menu.hidden, true);
  } finally { dom.window.close(); }
});

test('falls back to native controls when the forum adds an unknown message action', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads/example');
  try {
    const message = shadow.querySelector('[data-gcv-message]');
    const native = message.querySelector('[data-gcv-actions]');
    const extra = w.document.createElement('button');
    extra.textContent = 'Bookmark';
    native.append(extra);
    await sleep(200);
    assert.equal(message.hasAttribute('data-gcv-tools-ready'), false);
    assert.equal(message.querySelector('[data-gcv-message-tools]'), null);
    assert.equal(message.querySelector('[data-gcv-message-reply]'), null);
    assert.ok(extra.isConnected);
  } finally { dom.window.close(); }
});

test('opens native formatting controls from the full-width composer', async () => {
  const { dom, w, shadow, host } = shadowView('/forum/threads/example');
  try {
    w.document.querySelector('[aria-label="Open formatting tools"]').click();
    await sleep(200);
    assert.ok(host.hasAttribute('data-gcv-composing'));
    assert.ok(host.hasAttribute('data-gcv-tools-open'));
    assert.equal(w.document.querySelector('[aria-label="Formatting tools"]').getAttribute('aria-pressed'), 'true');
    assert.equal(shadow.activeElement?.getAttribute('aria-label'), 'Bold');
    assert.equal(shadow.querySelector('[aria-label="Underline"]').dataset.gcvEditorIcon, 'underline');
    assert.equal(shadow.querySelector('[aria-label="Attach file"]').dataset.gcvEditorIcon, 'attach');
    shadow.querySelector('[data-gcv-compose-cancel]').click();
    await sleep(200);
    assert.ok(!host.hasAttribute('data-gcv-tools-open'));
  } finally { dom.window.close(); }
});

test('routes the add menu and emoji button to native editor tools', async () => {
  const { dom, w, shadow, host } = shadowView('/forum/threads/example');
  try {
    const d = w.document;
    d.querySelector('.gcv-launch-add').click();
    await sleep(200);
    const menu = d.querySelector('.gcv-compose-add-menu');
    assert.ok(host.hasAttribute('data-gcv-can-add'));
    assert.ok(!menu.hidden);
    assert.equal(menu.querySelectorAll('button:not([hidden])').length, 3);
    let attached = 0, emoji = 0;
    shadow.querySelector('[aria-label="Attach file"]').addEventListener('click', () => attached++);
    shadow.querySelector('[aria-label="Emoji"]').addEventListener('click', () => emoji++);
    menu.querySelector('[data-native-tool="Attach file"]').click();
    assert.equal(attached, 1);
    assert.ok(menu.hidden);
    assert.ok(host.hasAttribute('data-gcv-tools-open'));
    d.querySelector('.gcv-compose-emoji').click();
    assert.equal(emoji, 1);
    d.querySelector('.gcv-compose-plus').click();
    assert.ok(!menu.hidden);
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    assert.ok(menu.hidden);
    assert.equal(d.activeElement, d.querySelector('.gcv-compose-plus'));
  } finally { dom.window.close(); }
});

test('keeps native editor options available from the separate send group', async () => {
  const { dom, w, shadow, host } = shadowView('/forum/threads/example');
  try {
    const d = w.document;
    d.querySelector('.gcv-launch-options').click();
    await sleep(200);
    const menu = d.querySelector('.gcv-compose-options-menu');
    assert.ok(!menu.hidden);
    assert.equal(d.querySelector('.gcv-compose-options').getAttribute('aria-expanded'), 'true');
    menu.querySelector('[data-native-option="Expand editor"]').click();
    assert.ok(menu.hidden);
    assert.ok(host.hasAttribute('data-gcv-composer-expanded'));
    shadow.querySelector('.ExpandableModal-header button').click();
    d.querySelector('.gcv-compose-options').click();
    menu.querySelector('[data-native-option="Cancel reply"]').click();
    await sleep(200);
    assert.ok(!host.hasAttribute('data-gcv-composing'));
  } finally { dom.window.close(); }
});

test('tracks the native editor empty state while typing', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads/example');
  try {
    w.document.querySelector('.gcv-compose-entry').click();
    await sleep(200);
    const panel = shadow.querySelector('[data-gcv-composer]');
    const editor = panel.querySelector('.tiptap');
    assert.ok(panel.hasAttribute('data-gcv-compose-empty'));
    editor.textContent = 'A reply';
    editor.dispatchEvent(new w.Event('input', { bubbles: true }));
    assert.ok(!panel.hasAttribute('data-gcv-compose-empty'));
    editor.textContent = '';
    editor.dispatchEvent(new w.Event('input', { bubbles: true }));
    assert.ok(panel.hasAttribute('data-gcv-compose-empty'));
  } finally { dom.window.close(); }
});

test('bundled icon paths match the vendored Material Icons', () => {
  const dom = new JSDOM('');
  try {
    const start = source.indexOf('const paths = ') + 'const paths = '.length;
    const paths = JSON.parse(source.slice(start, source.indexOf(';\n\n  // Glyphs sampled', start)));
    const parser = new dom.window.DOMParser();
    for (const [name, path] of Object.entries(paths)) {
      const svg = parser.parseFromString(read('third-party/material-icons/' + name + '.svg'), 'image/svg+xml');
      const original = [...svg.querySelectorAll('path')].filter(p => p.getAttribute('fill') !== 'none')
        .map(p => p.getAttribute('d')).join(' ');
      assert.equal(path, original, name);
      assert.ok(read('src/material-icons.css').includes('--gcv-icon-' + name.toLowerCase() + ': path('), name);
    }
  } finally { dom.window.close(); }
});

test('header menus and shortcut rail use the forum destinations', () => {
  const { dom, w, shadow, values } = shadowView('/forum/threads');
  try {
    const d = w.document;
    const theme = d.querySelector('[aria-label="Choose color theme"]');
    const help = d.querySelector('[aria-label="Chat view help"]');
    const apps = d.querySelector('button[aria-label="Apps"]');
    theme.click();
    assert.equal(theme.getAttribute('aria-expanded'), 'true');
    d.querySelector('[data-theme="dark"]').click();
    assert.equal(values.settings.theme, 'dark');
    assert.equal(theme.querySelector('span').textContent, 'Dark');
    help.click();
    assert.equal(d.querySelector('.gcv-help-popover').hidden, false);
    apps.click();
    assert.equal(d.querySelector('.gcv-help-popover').hidden, true);
    assert.equal(d.querySelector('.gcv-tools-popover').hidden, false);
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    assert.equal(d.querySelector('.gcv-tools-popover').hidden, true);
    assert.equal(d.activeElement, apps);
    let clicked = false;
    shadow.querySelector('nav a[href="/forum/posts"]').addEventListener('click', event => {
      event.preventDefault();
      clicked = true;
    });
    d.querySelector('#gcv-rail a[href="/forum/posts"]').click();
    assert.ok(clicked);
    const toggle = d.querySelector('.gcv-tool-home');
    assert.equal(toggle.getAttribute('aria-expanded'), 'true');
    toggle.click();
    assert.equal(toggle.getAttribute('aria-expanded'), 'false');
    assert.ok(d.querySelector('.gcv-tool-rail').hasAttribute('data-collapsed'));
    toggle.click();
    assert.equal(toggle.getAttribute('aria-expanded'), 'true');
    assert.ok(d.querySelector('.gcv-brand img[src^="data:image/png;base64,"]'));
    assert.ok(d.querySelector('.gcv-tools-popover a[href="/mini-courses"]'));
    assert.ok(d.querySelector('.gcv-tools-popover a[href="/videos/categories"]'));
    assert.ok(d.querySelector('.gcv-tools-popover a[href="/toolbox"]'));
    assert.equal(d.querySelector('#gcv-rail a[href="/forum/posts"]').closest('details').querySelector('summary').textContent, 'Shortcuts');
  } finally { dom.window.close(); }
});

test('positions native profile tooltips beside their trigger and keeps them in the viewport', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads/example');
  try {
    const trigger = shadow.querySelector('.fixture-profile-trigger');
    let bounds = { left: 280, right: 312, top: 120, bottom: 152 };
    trigger.getBoundingClientRect = () => bounds;
    trigger.dispatchEvent(new w.Event('focusin', { bubbles: true }));
    const card = shadow.querySelector('.MuiTooltip-popper');
    assert.ok(card);
    card.getBoundingClientRect = () => ({ width: 336, height: 300 });
    await sleep(180);
    assert.ok(card.hasAttribute('data-gcv-profile-card'));
    assert.equal(card.style.getPropertyValue('--gcv-card-left'), '320px');
    assert.equal(card.style.getPropertyValue('--gcv-card-top'), '120px');
    assert.equal(card.dataset.gcvCardSide, 'right');
    bounds = { left: 980, right: 1012, top: 700, bottom: 732 };
    w.requestAnimationFrame = callback => w.setTimeout(callback, 0);
    w.dispatchEvent(new w.Event('scroll'));
    await sleep(30);
    assert.ok(card.hasAttribute('data-gcv-scroll-hidden'));
    assert.equal(card.style.getPropertyValue('--gcv-card-left'), '320px');
    await sleep(220);
    assert.equal(card.style.getPropertyValue('--gcv-card-left'), '636px');
    assert.equal(card.style.getPropertyValue('--gcv-card-top'), '460px');
    assert.equal(card.dataset.gcvCardSide, 'left');
    let clicked = false;
    card.querySelector('a').addEventListener('click', event => { event.preventDefault(); clicked = true; });
    card.querySelector('a').click();
    assert.ok(clicked);
    w.document.querySelector('[aria-label="Settings"]').click();
    w.document.querySelector('[aria-label="Show original forum"]').click();
    assert.ok(!card.hasAttribute('data-gcv-profile-card'));
    assert.equal(card.style.getPropertyValue('--gcv-card-left'), '');
  } finally { dom.window.close(); }
});

test('uses page progress styling only for non-interactive loading indicators', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads/example');
  try {
    const loading = w.document.createElement('div');
    loading.innerHTML = '<span class="MuiCircularProgress-root" role="progressbar"></span><button><span class="MuiCircularProgress-root" role="progressbar"></span></button>';
    shadow.append(loading);
    const pageLoader = w.document.createElement('div');
    pageLoader.id = 'loader';
    pageLoader.innerHTML = '<svg></svg>';
    w.document.body.prepend(pageLoader);
    await sleep(180);
    assert.ok(loading.firstElementChild.hasAttribute('data-gcv-page-loading'));
    assert.ok(!loading.querySelector('button span').hasAttribute('data-gcv-page-loading'));
    assert.ok(pageLoader.hasAttribute('data-gcv-page-loading'));
    w.document.querySelector('[aria-label="Settings"]').click();
    w.document.querySelector('[aria-label="Show original forum"]').click();
    assert.equal(shadow.querySelector('[data-gcv-page-loading]'), null);
    assert.ok(!pageLoader.hasAttribute('data-gcv-page-loading'));
  } finally { dom.window.close(); }
});

test('keeps participant avatar clicks separate from thread navigation', async () => {
  const { dom, shadow } = shadowView('/forum/threads');
  try {
    const row = shadow.querySelector('[data-gcv-row]');
    const cell = row.querySelector('[id^="cell-Participants-"]');
    cell.innerHTML = '<span class="UserAvatarWithOnlineIndicator-root">A</span>';
    await sleep(180);
    assert.ok(cell.hasAttribute('data-gcv-participant-cell'));
    let navigations = 0;
    row.querySelector('[data-gcv-thread-cell] a').addEventListener('click', event => {
      event.preventDefault();
      navigations++;
    });
    cell.firstElementChild.click();
    assert.equal(navigations, 0);
  } finally { dom.window.close(); }
});

test('selects only the first nested participant avatar and preserves its trigger', () => {
  const { dom, shadow } = shadowView('/forum/threads');
  try {
    const row = shadow.querySelector('[data-gcv-row]');
    const group = row.querySelector('[data-gcv-list-avatar-group]');
    assert.ok(group);
    assert.equal(group.querySelectorAll('.UserAvatarWithOnlineIndicator-root').length, 3);
    assert.equal(group.querySelectorAll('[data-gcv-list-avatar-item]').length, 1);
    assert.ok(group.querySelector('[data-gcv-list-avatar-item].fixture-profile-trigger'));
    assert.equal(group.querySelectorAll('[data-gcv-list-avatar]').length, 1);
    assert.match(read('src/chat-fidelity.css'), /\[data-gcv-list-avatar-group\] > :not\(\[data-gcv-list-avatar-item\]\)/);
  } finally { dom.window.close(); }
});

test('list controls open the native thread and copy its link with keyboard dismissal', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads');
  try {
    const row = shadow.querySelector('[data-gcv-row]');
    const tools = row.querySelector('[data-gcv-list-tools]');
    const trigger = tools.querySelector('button');
    const menu = tools.querySelector('[data-gcv-list-menu]');
    const link = tools.querySelector('[data-gcv-open-thread]');
    assert.equal(link.href, row.querySelector('[data-gcv-thread-cell] a').href);
    assert.equal(link.target, '_blank');
    trigger.click();
    assert.equal(menu.hidden, false);
    assert.equal(trigger.getAttribute('aria-expanded'), 'true');
    menu.querySelector('button').dispatchEvent(new w.KeyboardEvent('keydown', {
      key: 'Escape', bubbles: true, composed: true
    }));
    assert.equal(menu.hidden, true);
    assert.equal(shadow.activeElement, trigger);
    let copied = '';
    Object.defineProperty(w.navigator, 'clipboard', {
      value: { writeText: async value => { copied = value; } }
    });
    trigger.click();
    menu.querySelector('button').click();
    await sleep(20);
    assert.equal(copied, link.href);
    assert.equal(menu.querySelector('button').textContent, 'Link copied');
    w.document.querySelector('[aria-label="Settings"]').click();
    w.document.querySelector('[aria-label="Show original forum"]').click();
    assert.equal(shadow.querySelector('[data-gcv-list-tools]'), null);
  } finally { dom.window.close(); }
});

test('renders a real second line and restores native list cells when disabled', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads');
  try {
    const cell = shadow.querySelector('[data-gcv-thread-cell]');
    const preview = cell.querySelector('[data-gcv-list-preview]');
    assert.equal(preview.textContent, 'Example space · 12 replies');
    assert.ok(cell.hasAttribute('data-gcv-list-ready'));
    assert.equal(cell.parentElement.querySelectorAll('[data-gcv-row-highlight]').length, 1);
    cell.querySelector('.MuiChip-label').textContent = 'New space';
    await sleep(200);
    assert.equal(cell.querySelectorAll('[data-gcv-list-preview]').length, 1);
    assert.equal(preview.textContent, 'New space · 12 replies');
    w.document.querySelector('[aria-label="Settings"]').click();
    w.document.querySelector('[aria-label="Show original forum"]').click();
    assert.equal(cell.querySelector('[data-gcv-list-preview]'), null);
    assert.equal(shadow.querySelector('[data-gcv-row-highlight]'), null);
    assert.ok(cell.querySelector('a[href]'));
  } finally { dom.window.close(); }
});

test('animates route changes once and cleans up after navigation', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads/example');
  try {
    assert.equal(shadow.querySelector('[data-gcv-enter]'), null);
    w.history.pushState({}, '', '/forum/threads');
    w.dispatchEvent(new w.PopStateEvent('popstate'));
    await sleep(150);
    assert.equal(shadow.querySelector('[data-gcv-content]').dataset.gcvEnter, 'back');
    assert.equal(w.document.querySelector('#gcv-shell').dataset.gcvEnter, 'back');
    await sleep(300);
    assert.equal(shadow.querySelector('[data-gcv-enter]'), null);
    shadow.querySelector('.content, .layout').append(w.document.createElement('span'));
    await sleep(150);
    assert.equal(shadow.querySelector('[data-gcv-enter]'), null);
  } finally { dom.window.close(); }
});

test('honors reduced motion during navigation', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads/example', w => {
    w.matchMedia = query => ({ matches: query.includes('reduced-motion'), addEventListener() {} });
  });
  try {
    w.history.pushState({}, '', '/forum/threads');
    w.dispatchEvent(new w.PopStateEvent('popstate'));
    await sleep(150);
    assert.equal(shadow.querySelector('[data-gcv-enter]'), null);
    assert.equal(w.document.querySelector('#gcv-shell').hasAttribute('data-gcv-enter'), false);
  } finally { dom.window.close(); }
});

test('carries a same-tab navigation transition across a document load', () => {
  const { dom, w, shadow } = shadowView('/forum/threads/example', w => {
    w.sessionStorage.setItem('forum-chat-view:navigation', JSON.stringify({
      route: '/forum/threads/example', from: 'threads', at: Date.now()
    }));
  });
  try {
    assert.equal(shadow.querySelector('[data-gcv-content]').dataset.gcvEnter, 'forward');
    assert.equal(w.sessionStorage.getItem('forum-chat-view:navigation'), null);
  } finally { dom.window.close(); }
});

test('uses the native conversation avatar in the title bar when available', () => {
  const { dom, w } = shadowView('/forum/threads/example', w => {
    const avatar = w.document.querySelector('forum-page').shadowRoot.querySelector('[data-name="Alex"]');
    avatar.innerHTML = '<span class="UserAvatarWithOnlineIndicator-root"><img src="https://app.guardyoureyes.com/avatar.png"></span>';
  });
  try {
    const avatar = w.document.querySelector('.gcv-pane-avatar img');
    assert.equal(avatar.src, 'https://app.guardyoureyes.com/avatar.png');
    assert.equal(avatar.alt, '');
  } finally { dom.window.close(); }
});

test('keeps native profile actions and exposes forum statistics on demand', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads/example');
  try {
    const trigger = shadow.querySelector('.fixture-profile-trigger');
    trigger.dispatchEvent(new w.Event('focusin', { bubbles: true }));
    const card = shadow.querySelector('.MuiTooltip-popper');
    await sleep(180);
    const layout = card.querySelector('[data-gcv-profile-layout]');
    const facts = card.querySelector('[data-gcv-profile-facts]');
    const streak = card.querySelector('[data-gcv-profile-streak]');
    const details = card.querySelector('[data-gcv-profile-details]');
    assert.ok(layout && facts && streak && details);
    assert.equal(details.getAttribute('aria-expanded'), 'false');
    w.requestAnimationFrame = callback => w.setTimeout(callback, 0);
    details.click();
    assert.equal(details.getAttribute('aria-expanded'), 'true');
    assert.ok(card.hasAttribute('data-gcv-profile-expanded'));
    details.click();
    assert.equal(details.getAttribute('aria-expanded'), 'false');
    assert.ok(!card.hasAttribute('data-gcv-profile-expanded'));
    let messageClicked = false;
    card.querySelector('a.MuiButton-root').addEventListener('click', event => {
      event.preventDefault();
      messageClicked = true;
    });
    card.querySelector('a.MuiButton-root').click();
    assert.ok(messageClicked);
    w.document.querySelector('[aria-label="Settings"]').click();
    w.document.querySelector('[aria-label="Show original forum"]').click();
    assert.equal(card.querySelector('[data-gcv-profile-details]'), null);
    assert.equal(card.querySelector('[data-gcv-profile-facts]'), null);
    assert.ok(facts.isConnected);
  } finally { dom.window.close(); }
});

test('keeps layout markers in place across unrelated DOM updates and removes stale ones', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads/example');
  try {
    await sleep(180);
    const body = shadow.querySelector('[data-gcv-page-body]');
    const message = shadow.querySelector('[data-gcv-message]');
    const header = shadow.querySelector('[data-gcv-thread-header]');
    const observed = new Set([body, message, header]);
    assert.ok([...observed].every(Boolean));
    const changes = [];
    const observer = new w.MutationObserver(records => changes.push(...records));
    observer.observe(shadow, { attributes: true, subtree: true, attributeFilter: [
      'data-gcv-page-body', 'data-gcv-message', 'data-gcv-thread-header', 'data-gcv-structured'
    ] });
    shadow.append(w.document.createElement('span'));
    await sleep(200);
    assert.equal(changes.filter(record => observed.has(record.target)).length, 0);
    observer.disconnect();
    body.replaceWith(w.document.createElement('section'));
    shadow.append(body); // The site can reuse a node outside the page body.
    await sleep(200);
    assert.ok(!body.hasAttribute('data-gcv-page-body'));
  } finally { dom.window.close(); }
});

test('separates nested draft status from the native post control', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads/example');
  try {
    shadow.querySelector('.native-reply').click();
    await sleep(180);
    const panel = shadow.querySelector('[data-gcv-composer]');
    const send = panel.querySelector('[data-gcv-compose-send]');
    send.textContent = 'Post';
    panel.append(w.document.createElement('span'));
    await sleep(180);
    const status = panel.querySelector('[data-gcv-compose-status]');
    assert.equal(status.textContent, 'Draft saved');
    assert.ok(panel.querySelector('[data-gcv-compose-controls]').contains(send));
    assert.ok(!status.contains(send));
    status.remove();
    await sleep(180);
    assert.equal(panel.querySelector('[data-gcv-compose-status]'), null);
    assert.ok(panel.querySelector('[data-gcv-compose-controls]').contains(send));
  } finally { dom.window.close(); }
});

test('styles appended posts during scrolling without rescanning the thread', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads/example');
  try {
    await sleep(220);
    const post = shadow.querySelector('.PostRow-root').cloneNode(true);
    post.querySelectorAll('[data-gcv-message-tools], [data-gcv-message-reply]').forEach(node => node.remove());
    for (const node of [post, ...post.querySelectorAll('*')]) {
      for (const attr of [...node.attributes]) if (attr.name.startsWith('data-gcv-')) node.removeAttribute(attr.name);
    }
    const query = shadow.querySelectorAll.bind(shadow);
    let scans = 0;
    shadow.querySelectorAll = (selector, ...args) => {
      if (selector === '.PostContent-root') scans++;
      return query(selector, ...args);
    };
    w.dispatchEvent(new w.Event('scroll'));
    shadow.querySelector('.support-grid > div').append(post);
    await sleep(0);
    assert.ok(post.hasAttribute('data-gcv-message'));
    assert.ok(post.querySelector('[data-gcv-message-tools]'));
    for (let i = 0; i < 4; i++) {
      await sleep(55);
      w.dispatchEvent(new w.Event('scroll'));
    }
    assert.equal(scans, 0);
    await sleep(360);
    assert.equal(scans, 0);
    assert.ok(!w.document.querySelector('[data-gcv-scroll-hidden]'));
  } finally { dom.window.close(); }
});

test('defers structural page processing until scrolling settles', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads/example');
  try {
    await sleep(220);
    const query = shadow.querySelectorAll.bind(shadow);
    let scans = 0;
    shadow.querySelectorAll = (selector, ...args) => {
      if (selector === '.PostContent-root') scans++;
      return query(selector, ...args);
    };
    w.dispatchEvent(new w.Event('scroll'));
    shadow.querySelector('.content, .layout').append(w.document.createElement('section'));
    await sleep(70);
    assert.equal(scans, 0);
    await sleep(200);
    assert.ok(scans > 0);
  } finally { dom.window.close(); }
});

test('styles new thread list rows before a deferred page sync', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads');
  try {
    await sleep(220);
    const row = shadow.querySelector('[data-gcv-row]').cloneNode(true);
    row.id = 'row-9999';
    row.querySelectorAll('[data-gcv-list-tools], [data-gcv-list-preview], [data-gcv-row-highlight]').forEach(node => node.remove());
    for (const node of [row, ...row.querySelectorAll('*')]) {
      for (const attr of [...node.attributes]) if (attr.name.startsWith('data-gcv-')) node.removeAttribute(attr.name);
    }
    w.dispatchEvent(new w.Event('scroll'));
    shadow.querySelector('[role="table"]').append(row);
    await sleep(0);
    assert.ok(row.hasAttribute('data-gcv-row'));
    assert.ok(row.querySelector('[data-gcv-list-preview]'));
  } finally { dom.window.close(); }
});

test('extends a list group without rescanning the page', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads');
  try {
    await sleep(220);
    const last = shadow.querySelector('[data-gcv-list-last]');
    const row = last.cloneNode(true);
    row.id = 'row-9998';
    row.querySelectorAll('[data-gcv-list-tools], [data-gcv-list-preview], [data-gcv-row-highlight]').forEach(node => node.remove());
    for (const node of [row, ...row.querySelectorAll('*')]) {
      for (const attr of [...node.attributes]) if (attr.name.startsWith('data-gcv-')) node.removeAttribute(attr.name);
    }
    const query = shadow.querySelectorAll.bind(shadow);
    let scans = 0;
    shadow.querySelectorAll = (selector, ...args) => {
      if (selector === '[role="row"][id^="row-"]') scans++;
      return query(selector, ...args);
    };
    w.dispatchEvent(new w.Event('scroll'));
    last.after(row);
    await sleep(0);
    assert.ok(row.hasAttribute('data-gcv-list-last'));
    assert.ok(row.hasAttribute('data-gcv-group-end'));
    assert.ok(!last.hasAttribute('data-gcv-list-last'));
    assert.ok(!last.hasAttribute('data-gcv-group-end'));
    await sleep(220);
    assert.equal(scans, 0);
  } finally { dom.window.close(); }
});

test('updates avatar hover cards without rescanning the thread', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads/example');
  try {
    await sleep(220);
    const query = shadow.querySelectorAll.bind(shadow);
    let scans = 0;
    shadow.querySelectorAll = (selector, ...args) => {
      if (selector === '.PostContent-root') scans++;
      return query(selector, ...args);
    };
    const ripple = w.document.createElement('span');
    ripple.className = 'MuiTouchRipple-root';
    shadow.querySelector('.fixture-profile-trigger').append(ripple);
    shadow.querySelector('.fixture-profile-trigger').dispatchEvent(new w.Event('focusin', { bubbles: true }));
    await sleep(180);
    ripple.remove();
    await sleep(160);
    assert.ok(shadow.querySelector('[data-gcv-profile-card]'));
    assert.equal(scans, 0);
  } finally { dom.window.close(); }
});

test('reaction pills toggle the native like and reflect its selected state', async () => {
  const { dom, shadow } = shadowView('/forum/threads/example');
  try {
    const message = shadow.querySelector('[data-gcv-message]');
    const native = message.querySelector('[data-gcv-action-kind="like"]');
    let clicks = 0;
    native.addEventListener('click', () => {
      clicks++;
      native.setAttribute('aria-pressed', String(clicks % 2 === 1));
    });
    const toggle = message.querySelector('[data-gcv-reaction-toggle]');
    assert.ok(toggle);
    assert.equal(toggle.getAttribute('aria-pressed'), 'false');
    toggle.click();
    await sleep(30);
    assert.equal(clicks, 1);
    assert.equal(toggle.getAttribute('aria-pressed'), 'true');
    toggle.click();
    await sleep(30);
    assert.equal(clicks, 2);
    assert.equal(toggle.getAttribute('aria-pressed'), 'false');
  } finally { dom.window.close(); }
});

test('Messages uses the chat service conversations and links to the native chat', async () => {
  const calls = [];
  const { dom, w } = shadowView('/forum/threads', window => {
    window.fetch = async (url, options) => {
      calls.push({ url, options });
      const data = url.includes('api.chat.app.guardyoureyes.com')
        ? JSON.parse(options.body).query.includes('ForumChatViewChatAccount') ? { currentUser: { id: 42 } } : { myConversations: [
          { id: 'c1', type: 'Direct', unreadMessageCount: 2, conversationToUser: { isHidden: false },
            participants: [{ id: 42, username: 'Morgan' }, { id: 7, username: 'Alex' }] },
          { id: 'c2', type: 'Support', participants: [] },
          { id: 'c3', type: 'Direct', conversationToUser: { isHidden: true }, participants: [] }
        ] }
        : { currentUser: { id: 42, username: 'Morgan' } };
      return { ok: true, json: async () => ({ data }) };
    };
  });
  try {
    await sleep(80);
    const messages = [...w.document.querySelectorAll('#gcv-rail details')]
      .find(n => n.querySelector('summary').textContent === 'Messages');
    const links = [...messages.querySelectorAll('a')];
    assert.equal(links.length, 1);
    assert.equal(links[0].getAttribute('href'), '/chats?conversationId=c1');
    assert.match(links[0].textContent, /Alex2/);
    const request = calls.find(call => call.url.includes('api.chat.app.guardyoureyes.com') &&
      JSON.parse(call.options.body).query.includes('myConversations'));
    assert.equal(request.options.headers.authorization, 'Bearer fixture-session');
    assert.match(JSON.parse(request.options.body).query, /myConversations/);
    assert.doesNotMatch(JSON.parse(request.options.body).query, /body|email/);
  } finally { dom.window.close(); }
});

test('Chat tab identity is independent of the forum layout', async () => {
  const { dom, w } = shadowView('/forum/threads');
  try {
    const d = w.document;
    assert.equal(d.title, 'Chat - Google Chat');
    assert.ok(d.querySelector('link[data-gcv-tab-icon]').href.startsWith('data:image/png;base64,'));
    d.title = 'Forum title';
    await sleep(20);
    assert.equal(d.title, 'Chat - Google Chat');
    d.querySelector('[aria-label="Show original forum"]').click();
    assert.equal(d.title, 'Chat - Google Chat');
    const menu = openNativeAccountMenu(w);
    await sleep(30);
    menu.querySelector('[aria-label="Disguise browser tab"]').click();
    assert.equal(d.title, 'Forum title');
    assert.equal(d.querySelector('[data-gcv-tab-icon]'), null);
  } finally { dom.window.close(); }
});

test('native account and Chat settings independently control tab disguise and layout', async () => {
  const { dom, w, values } = setup('/forum/threads', { settings: { enabled: false, theme: 'system' } });
  try {
    const d = w.document;
    d.title = 'Native forum';
    const menu = openNativeAccountMenu(w);
    await sleep(30);
    const checkbox = menu.querySelector('[aria-label="Disguise browser tab"]');
    assert.equal(checkbox.checked, false);
    assert.ok(checkbox.closest('.MuiSwitch-root'));
    const layout = menu.querySelector('[data-gcv-layout-switch]');
    const tabRow = checkbox.closest('label');
    assert.ok(layout.classList.contains('native-row'));
    const nativeRows = menu.querySelector('.native-menu-rows');
    assert.equal(layout.parentElement, nativeRows);
    assert.equal(tabRow.parentElement, nativeRows);
    assert.equal(nativeRows.querySelector('.native-row').parentElement, nativeRows);
    assert.equal(layout.nextElementSibling, tabRow);
    assert.match(tabRow.textContent, /Disguise browser tab/);
    assert.match(tabRow.textContent, /Google Chat tab title and icon/);
    assert.equal(w.getComputedStyle(layout).display, 'flex');
    assert.equal(w.getComputedStyle(tabRow).display, 'flex');
    assert.equal(w.getComputedStyle(tabRow).width, '100%');
    assert.equal(menu.querySelectorAll('#native-tracker').length, 1);
    checkbox.click();
    assert.ok(checkbox.closest('.MuiSwitch-switchBase').classList.contains('Mui-checked'));
    assert.equal(d.title, 'Chat - Google Chat');
    assert.equal(d.querySelector('#gcv-shell'), null);
    assert.equal(values.settings.tabDisguise, true);
    menu.querySelector('[data-gcv-layout-switch]').click();
    assert.ok(d.querySelector('#gcv-shell'));
    assert.equal(d.title, 'Chat - Google Chat');
    menu.remove();
    d.querySelector('[aria-label="Settings"]').click();
    const tabOption = d.querySelector('[aria-label="Disguise browser tab"]');
    assert.equal(tabOption.getAttribute('aria-checked'), 'true');
    assert.match(tabOption.textContent, /Disguise browser tab.*Google Chat tab title and icon/);
    assert.equal(tabOption.nextElementSibling.getAttribute('aria-label'), 'Show original forum');
    tabOption.click();
    assert.equal(d.title, 'Native forum');
    assert.ok(d.querySelector('#gcv-shell'));
    assert.equal(values.settings.tabDisguise, false);
    d.querySelector('[aria-label="Settings"]').click();
    d.querySelector('[aria-label="Show original forum"]').click();
    const reopened = openNativeAccountMenu(w);
    await sleep(30);
    assert.equal(reopened.querySelector('[aria-label="Disguise browser tab"]').checked, false);
    assert.equal(d.querySelector('#gcv-restore'), null);
  } finally { dom.window.close(); }
});

test('uses the official Chat favicon and retires competing native icons', async () => {
  let native;
  const { dom, w } = shadowView('/forum/threads', window => {
    native = window.document.createElement('link');
    native.rel = 'shortcut icon';
    native.href = '/favicon-en-32x32.png';
    native.sizes = '32x32';
    window.document.head.append(native);
  });
  try {
    const d = w.document;
    assert.equal(native.rel, 'gcv-original-icon');
    const icon = d.querySelector('link[data-gcv-tab-icon]');
    assert.equal(icon.type, 'image/png');
    assert.equal(icon.getAttribute('sizes'), '64x64');
    assert.ok(icon.href.startsWith('data:image/png;base64,'));
    const late = d.createElement('link');
    late.rel = 'icon';
    late.href = '/favicon-en-16x16.png';
    d.head.append(late);
    await sleep(20);
    assert.equal(late.rel, 'gcv-original-icon');
    d.querySelector('[aria-label="Settings"]').click();
    d.querySelector('[aria-label="Disguise browser tab"]').click();
    assert.equal(native.rel, 'shortcut icon');
    assert.equal(late.rel, 'icon');
  } finally { dom.window.close(); }
});

test('uses the userscript request API for chat and displays its conversations', async () => {
  let request;
  const { dom, w } = shadowView('/forum/threads', window => {
    window.GM_xmlhttpRequest = options => {
      const query = JSON.parse(options.data).query;
      if (query.includes('myConversations')) request = options;
      const response = query.includes('myConversations') ? { data: { myConversations: [{
        id: '17', type: 'Direct', conversationToUser: { isHidden: false },
        participants: [{ id: 42, username: 'Me' }, { id: 1, username: 'Alex' }]
      }] } } : { data: { currentUser: { id: 42, username: 'Me' } } };
      options.onload({ status: 200, responseText: JSON.stringify(response) });
    };
    const fetch = window.fetch;
    window.fetch = (url, options) => {
      assert.ok(!url.includes('api.chat.app.guardyoureyes.com'), 'chat should use the request API');
      return fetch(url, options);
    };
  });
  try {
    await sleep(50);
    assert.equal(request.url, 'https://api.chat.app.guardyoureyes.com/graphql');
    assert.equal(request.headers.authorization, 'Bearer fixture-session');
    assert.equal(request.anonymous, true);
    assert.match(JSON.parse(request.data).query, /myConversations/);
    assert.equal(w.document.querySelector('.gcv-direct-link').getAttribute('href'), '/chats?conversationId=17');
  } finally { dom.window.close(); }
});

test('renders conversations when the separate chat account request fails', async () => {
  const { dom, w } = shadowView('/forum/threads', window => {
    window.fetch = async (url, options) => {
      if (!url.includes('api.chat.app.guardyoureyes.com')) {
        return { ok: true, json: async () => ({ data: { currentUser: { id: 42, username: 'Morgan' } } }) };
      }
      const query = JSON.parse(options.body).query;
      const result = query.includes('ForumChatViewChatAccount')
        ? { errors: [{ message: 'Account unavailable', extensions: { code: 'INTERNAL_SERVER_ERROR' } }] }
        : { data: { myConversations: [
          { id: 'visible', type: 'Direct', conversationToUser: { isHidden: false },
            participants: [{ id: 9, username: 'Morgan' }, { id: 8, username: 'Alex' }] },
          { id: 'hidden', type: 'Direct', conversationToUser: { isHidden: true }, participants: [] },
          null
        ] }, errors: [{ message: 'An optional field failed' }] };
      return { ok: true, json: async () => result };
    };
  });
  try {
    await sleep(80);
    const links = [...w.document.querySelectorAll('.gcv-direct-link')];
    assert.equal(links.length, 1);
    assert.equal(links[0].getAttribute('href'), '/chats?conversationId=visible');
    assert.match(links[0].textContent, /Alex/);
    assert.doesNotMatch(links[0].textContent, /Morgan/);
  } finally { dom.window.close(); }
});

test('matches the native first-page request and uses positive offsets for later pages', async () => {
  const requests = [];
  const { dom, w } = shadowView('/forum/threads', window => {
    window.fetch = async (url, options) => {
      if (!url.includes('api.chat.app.guardyoureyes.com')) {
        return { ok: true, json: async () => ({ data: { currentUser: { id: 42, username: 'Morgan' } } }) };
      }
      const body = JSON.parse(options.body);
      if (!body.query.includes('myConversations')) {
        return { ok: true, json: async () => ({ data: { currentUser: { id: 42, username: 'Morgan' } } }) };
      }
      requests.push(body);
      if (body.variables?.offset === 0) {
        return { ok: true, json: async () => ({ errors: [{ extensions: { code: 'BAD_REQUEST' } }] }) };
      }
      const offset = body.variables?.offset || 0;
      const count = offset ? 1 : 20;
      return { ok: true, json: async () => ({ data: { myConversations: Array.from({ length: count }, (_, i) => ({
        id: String(offset + i + 1), type: 'Direct', conversationToUser: { isHidden: false },
        participants: [{ id: 42, username: 'Morgan' }, { id: 100 + offset + i, username: 'Contact ' + (offset + i) }]
      })) } }) };
    };
  });
  try {
    await sleep(80);
    assert.deepEqual(requests[0].variables, { limit: 20 });
    assert.equal(w.document.querySelectorAll('.gcv-direct-link').length, 5);
    for (const count of [10, 15, 20]) {
      w.document.querySelector('[aria-label="Load more chats"]').click();
      assert.equal(w.document.querySelectorAll('.gcv-direct-link').length, count);
      assert.equal(requests.length, 1);
    }
    w.document.querySelector('[aria-label="Load more chats"]').click();
    await sleep(80);
    assert.deepEqual(requests[1].variables, { limit: 20, offset: 20 });
    assert.equal(w.document.querySelectorAll('.gcv-direct-link').length, 21);
    assert.equal(w.document.querySelector('[aria-label="Load more chats"]'), null);
  } finally { dom.window.close(); }
});

test('opens native conversations in the forum and protects an unsent draft when switching', async () => {
  const { dom, w, host } = shadowView('/forum/threads', window => {
    window.customElements.define('chat-full-page', class extends window.HTMLElement {
      connectedCallback() {
        const shadow = this.attachShadow({ mode: 'open' });
        shadow.innerHTML = '<div class="ViewLayout-middleArea"><div contenteditable="true"></div></div>';
      }
    });
    window.fetch = async (url, options) => {
      if (!url.includes('api.chat.app.guardyoureyes.com')) {
        return { ok: true, json: async () => ({ data: { currentUser: { id: 42, username: 'Morgan' } } }) };
      }
      const query = JSON.parse(options.body).query;
      const data = query.includes('myConversations') ? { myConversations: [17, 18].map(id => ({
        id, type: 'Direct', conversationToUser: { isHidden: false },
        participants: [{ id: 42, username: 'Morgan' }, { id: id + 100, username: 'Contact ' + id }]
      })) } : { currentUser: { id: 42, username: 'Morgan' } };
      return { ok: true, json: async () => ({ data }) };
    };
  });
  try {
    await sleep(80);
    const d = w.document;
    const links = () => [...d.querySelectorAll('.gcv-direct-link')];
    links()[0].click();
    const pane = d.querySelector('.gcv-direct-pane');
    const native = pane.querySelector('chat-full-page');
    assert.equal(pane.hidden, false);
    assert.equal(native.getAttribute('token'), 'fixture-session');
    assert.equal(native.getAttribute('conversation-id'), '17');
    assert.equal(native.getAttribute('init-view'), 'Conversation');
    assert.equal(pane.querySelector('[role="status"]').hidden, true);
    assert.equal(w.location.pathname, '/forum/threads');
    assert.equal(links()[0].getAttribute('aria-current'), 'page');
    assert.equal(d.activeElement.getAttribute('aria-label'), 'Back to forum');
    let canonicalEventReachedSite = false;
    w.addEventListener('chat-canonicalize-url-action', () => { canonicalEventReachedSite = true; });
    w.dispatchEvent(new w.CustomEvent('chat-canonicalize-url-action'));
    assert.equal(canonicalEventReachedSite, false);
    native.shadowRoot.querySelector('[contenteditable]').textContent = 'Unsent reply';
    let confirmations = 0;
    w.confirm = () => { confirmations++; return false; };
    links()[1].click();
    assert.equal(confirmations, 1);
    assert.equal(pane.querySelector('chat-full-page'), native);
    pane.querySelector('[aria-label="Back to forum"]').click();
    assert.equal(pane.hidden, true);
    assert.equal(d.activeElement.dataset.conversationId, '17');
    links()[0].click();
    assert.equal(pane.querySelector('chat-full-page'), native);
    assert.equal(native.shadowRoot.querySelector('[contenteditable]').textContent, 'Unsent reply');
    w.confirm = () => { confirmations++; return true; };
    links()[1].click();
    assert.equal(confirmations, 2);
    assert.equal(pane.querySelector('chat-full-page').getAttribute('conversation-id'), '18');
    host.removeAttribute('token');
    await sleep(200);
    assert.equal(d.querySelector('.gcv-direct-pane'), null);
  } finally { dom.window.close(); }
});

test('offers the native chat page if the embedded chat cannot load', async () => {
  const { dom, w } = shadowView('/forum/threads', window => {
    window.fetch = async (url, options) => {
      if (!url.includes('api.chat.app.guardyoureyes.com')) {
        return { ok: true, json: async () => ({ data: { currentUser: { id: 42, username: 'Morgan' } } }) };
      }
      const query = JSON.parse(options.body).query;
      return { ok: true, json: async () => ({ data: query.includes('myConversations')
        ? { myConversations: [{ id: 17, type: 'Direct', conversationToUser: { isHidden: false },
          participants: [{ id: 43, username: 'Alex' }] }] }
        : { currentUser: { id: 42, username: 'Morgan' } } }) };
    };
  });
  try {
    await sleep(80);
    w.document.querySelector('.gcv-direct-link').click();
    assert.ok(w.document.querySelector('[data-gcv-native-chat-loader]'));
    const now = w.Date.now;
    w.Date.now = () => now() + 30000;
    await sleep(160);
    const fallback = w.document.querySelector('.gcv-direct-pane-fallback');
    assert.equal(fallback.hidden, false);
    assert.equal(fallback.getAttribute('href'), '/chats?conversationId=17');
    assert.equal(w.document.querySelector('chat-full-page'), null);
    assert.equal(w.document.querySelectorAll('.gcv-direct-link').length, 1);
  } finally { dom.window.close(); }
});

test('reports a safe chat query error without exposing server details', async () => {
  const { dom, w } = shadowView('/forum/threads', window => {
    window.fetch = async (url, options) => ({
      ok: true,
      json: async () => url.includes('api.chat.app.guardyoureyes.com')
        ? { data: null, errors: [{ message: 'private server detail', extensions: { code: 'FORBIDDEN' } }] }
        : { data: { currentUser: { id: 42, username: 'Morgan' } } }
    });
  });
  try {
    await sleep(80);
    const error = w.document.querySelector('.gcv-direct-error').textContent;
    assert.match(error, /FORBIDDEN/);
    assert.doesNotMatch(error, /private server detail/);
    assert.ok(w.document.querySelector('[aria-label="Retry loading messages"]'));
  } finally { dom.window.close(); }
});

test('retries a temporary chat failure and restores the sidebar', async () => {
  let retry, attempts = 0;
  const { dom, w } = shadowView('/forum/threads', window => {
    const setTimeout = window.setTimeout.bind(window);
    window.setTimeout = (callback, delay, ...args) => {
      if (delay === 15000) { retry = callback; return 12345; }
      return setTimeout(callback, delay, ...args);
    };
    window.fetch = async (url, options) => {
      if (!url.includes('api.chat.app.guardyoureyes.com')) {
        return { ok: true, json: async () => ({ data: { currentUser: { id: 42, username: 'Morgan' } } }) };
      }
      const query = JSON.parse(options.body).query;
      if (!query.includes('myConversations')) return { ok: true, json: async () => ({ data: { currentUser: { id: 42, username: 'Morgan' } } }) };
      const result = ++attempts === 1
        ? { errors: [{ extensions: { code: 'INTERNAL_SERVER_ERROR' } }] }
        : { data: { myConversations: [{ id: 'c1', type: 'Direct', conversationToUser: { isHidden: false },
          participants: [{ id: 42, username: 'Morgan' }, { id: 1, username: 'Alex' }] }] } };
      return { ok: true, json: async () => result };
    };
  });
  try {
    await sleep(80);
    assert.equal(typeof retry, 'function');
    assert.equal(w.document.querySelector('.gcv-direct-link'), null);
    retry();
    await sleep(80);
    assert.equal(attempts, 2);
    assert.match(w.document.querySelector('.gcv-direct-link').textContent, /Alex/);
    assert.equal(w.document.querySelector('.gcv-direct-error'), null);
  } finally { dom.window.close(); }
});

test('uses GYE menu glyphs and colors in both app surfaces', () => {
  const { dom, w } = shadowView('/forum/threads');
  try {
    const d = w.document;
    for (const [label, color] of [['Mini-courses', 'teal'], ['Videos', 'blue'], ['Toolbox', 'sky'], ['90 Day Chart', 'purple'], ['Library', 'yellow'], ['Chats', 'neutral']]) {
      const links = [...d.querySelectorAll('#gcv-shell a[aria-label]')].filter(n => n.getAttribute('aria-label') === label);
      assert.equal(links.length, 2);
      for (const link of links) {
        assert.equal(link.dataset.color, color);
        assert.ok(link.querySelector('.gcv-native-app-icon svg path[d]'));
      }
    }
  } finally { dom.window.close(); }
});

test('styles native DM messages and delegates reply to the native menu', async () => {
  let replies = 0;
  const { dom, w } = shadowView('/forum/threads', window => {
    window.requestAnimationFrame = callback => window.setTimeout(callback, 0);
    window.cancelAnimationFrame = id => window.clearTimeout(id);
    window.customElements.define('chat-full-page', class extends window.HTMLElement {
      connectedCallback() {
        const shadow = this.attachShadow({ mode: 'open' });
        const message = (mine, quote = '') => `
          <div data-item-index>
            <div class="MuiBox-root">
              ${mine ? '' : '<div class="UserAvatarWithOnlineIndicator-root" aria-label="Alex"></div>'}
              <div class="MuiPaper-root">
                <div class="MuiBox-root">
                  ${quote}
                  <div class="content"><p class="MuiTypography-root">Message</p></div>
                  <div class="footer"><p class="MuiTypography-root MuiTypography-caption">10:30</p></div>
                  <div class="menu"><button class="MuiIconButton-root">More</button></div>
                </div>
              </div>
            </div>
          </div>`;
        shadow.innerHTML = `<div class="ViewLayout-middleArea">
          <div data-testid="virtuoso-item-list">
            ${message(false)}${message(false)}${message(true, '<div class="quote"><p class="MuiTypography-root">Quoted</p></div>')}
          </div>
          <form><div contenteditable="true"></div></form>
        </div>`;
        for (const trigger of shadow.querySelectorAll('.MuiIconButton-root')) {
          trigger.addEventListener('click', () => {
            const item = window.document.createElement('button');
            item.setAttribute('role', 'menuitem');
            item.textContent = 'Reply';
            item.addEventListener('click', () => { replies++; item.remove(); });
            trigger.parentElement.append(item);
          });
        }
      }
    });
    window.fetch = async (url, options) => {
      const query = JSON.parse(options.body).query;
      const data = query.includes('myConversations')
        ? { myConversations: [{ id: 17, type: 'Direct', conversationToUser: { isHidden: false },
          participants: [{ id: 43, username: 'Alex' }] }] }
        : { currentUser: { id: 42, username: 'Morgan' } };
      return { ok: true, json: async () => ({ data }) };
    };
  });
  try {
    await sleep(80);
    w.document.querySelector('.gcv-direct-link').click();
    const pane = w.document.querySelector('.gcv-direct-pane');
    const shadow = pane.querySelector('chat-full-page').shadowRoot;
    const bubbles = [...shadow.querySelectorAll('[data-gcv-dm-bubble]')];
    assert.equal(bubbles.length, 3);
    assert.equal(bubbles[0].getAttribute('data-gcv-dm-heading'), 'Alex · 10:30');
    assert.ok(bubbles[0].hasAttribute('data-gcv-dm-continues'));
    assert.ok(bubbles[1].hasAttribute('data-gcv-dm-continuation'));
    assert.ok(bubbles[2].hasAttribute('data-gcv-dm-mine'));
    assert.ok(bubbles[2].querySelector('[data-gcv-dm-quote]'));
    const tools = pane.querySelector('.gcv-direct-tools');
    bubbles[2].dispatchEvent(new w.MouseEvent('pointerover', { bubbles: true, composed: true }));
    assert.equal(tools.hidden, false);
    assert.equal(tools.querySelector('[aria-label="Add reaction"]').hidden, true);
    tools.querySelector('[aria-label="Reply"]').click();
    await sleep(80);
    assert.equal(replies, 1);
    assert.equal(tools.hidden, true);
    pane.querySelector('[aria-label="Back to forum"]').click();
    assert.equal(pane.hidden, true);
  } finally { dom.window.close(); }
});
