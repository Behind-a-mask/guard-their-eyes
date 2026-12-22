const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const fixture = read('tests/fixture.html');
const css = ['src/chat-reference.css', 'src/chat-view.css', 'src/chat-details.css', 'src/material-icons.css', 'src/chat-refinement.css', 'src/chat-polish.css', 'src/chat-detail-pass.css', 'src/chat-fidelity.css', 'src/chat-conversation.css', 'src/chat-components.css', 'src/chat-live-details.css', 'src/chat-stability.css', 'src/chat-artwork.css'].map(read).join('\n');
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

test('theme choices persist and original view can be restored', () => {
  const { dom, w, values } = setup('/forum/threads', { systemDark: true });
  try {
    const d = w.document;
    assert.equal(d.documentElement.dataset.gcvTheme, 'dark');
    d.querySelector('[aria-label="Appearance"]').click();
    d.querySelector('[data-theme="light"]').click();
    assert.equal(d.documentElement.dataset.gcvTheme, 'light');
    assert.equal(values.settings.theme, 'light');
    d.querySelector('[aria-label="Show original forum"]').click();
    assert.equal(d.querySelector('#gcv-shell'), null);
    assert.ok(!d.documentElement.hasAttribute('data-gcv-active'));
    assert.equal(d.querySelector('[data-gcv-native-nav]'), null);
    d.querySelector('#gcv-restore').click();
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
  assert.match(user, /GM_addStyle\(/);
  assert.ok(user.includes(code));
  const shadowCss = css.replace(/html((?:\[[^\]]+\])+)/g, ':host($1)');
  const artwork = Object.fromEntries(['chat-light', 'chat-dark', 'calendar', 'keep', 'tasks', 'contacts']
    .map(name => [name, 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'third-party/google-chat-artwork', name + '.png')).toString('base64')]));
  assert.equal(code, source.replace("/* @gcv-shadow-css */ ''", () => JSON.stringify(shadowCss))
    .replace('/* @gcv-artwork */ {}', () => JSON.stringify(artwork)));
  assert.ok(user.includes('@version      ' + JSON.parse(read('package.json')).version));
  for (const browser of ['chrome', 'firefox']) {
    const manifest = JSON.parse(read('dist/' + browser + '/manifest.json'));
    assert.equal(manifest.manifest_version, 3);
    assert.equal(read('dist/' + browser + '/chat-view.js'), code);
    assert.equal(read('dist/' + browser + '/chat-view.css'), documentCss);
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
    assert.equal(d.querySelector('#gcv-shell').dataset.gcvVersion, '0.14.4');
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
    w.document.querySelector('[aria-label="Appearance"]').click();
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
    assert.match(w.document.body.textContent, /0\.14\.4 could not start/);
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
    w.fetch = (url, options) => new Promise(resolve => requests.push({ url, options, resolve }));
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
    w.document.querySelector('[aria-label="Appearance"]').click();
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
    const apps = d.querySelector('button[aria-label="Forum shortcuts"]');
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
    d.querySelector('.gcv-tool-rail a[href="/forum/posts"]').click();
    assert.ok(clicked);
    const toggle = d.querySelector('.gcv-tool-home');
    assert.equal(toggle.getAttribute('aria-expanded'), 'true');
    toggle.click();
    assert.equal(toggle.getAttribute('aria-expanded'), 'false');
    assert.ok(d.querySelector('.gcv-tool-rail').hasAttribute('data-collapsed'));
    toggle.click();
    assert.equal(toggle.getAttribute('aria-expanded'), 'true');
    assert.ok(d.querySelector('.gcv-brand img[src^="data:image/png;base64,"]'));
    assert.equal(d.querySelectorAll('.gcv-tool-rail img[src^="data:image/png;base64,"]').length, 4);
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
    w.document.querySelector('[aria-label="Appearance"]').click();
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
    w.document.querySelector('[aria-label="Appearance"]').click();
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
    w.document.querySelector('[aria-label="Appearance"]').click();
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
    w.document.querySelector('[aria-label="Appearance"]').click();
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
    w.document.querySelector('[aria-label="Appearance"]').click();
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

test('defers full thread processing until scrolling settles', async () => {
  const { dom, w, shadow } = shadowView('/forum/threads/example');
  try {
    await sleep(220);
    const post = shadow.querySelector('.PostRow-root').cloneNode(true);
    post.removeAttribute('data-gcv-message');
    const query = shadow.querySelectorAll.bind(shadow);
    let scans = 0;
    shadow.querySelectorAll = (selector, ...args) => {
      if (selector === '.PostContent-root') scans++;
      return query(selector, ...args);
    };
    w.dispatchEvent(new w.Event('scroll'));
    shadow.querySelector('.support-grid > div').append(post);
    for (let i = 0; i < 4; i++) {
      await sleep(55);
      w.dispatchEvent(new w.Event('scroll'));
    }
    assert.equal(scans, 0);
    assert.ok(!post.hasAttribute('data-gcv-message'));
    await sleep(360);
    assert.ok(scans > 0);
    assert.ok(post.hasAttribute('data-gcv-message'));
    assert.ok(!w.document.querySelector('[data-gcv-scroll-hidden]'));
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
