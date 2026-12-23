const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const write = (name, value) => {
  const target = path.join(root, name);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, value);
};
const css = ['src/chat-reference.css', 'src/chat-view.css', 'src/chat-details.css',
  'src/material-icons.css', 'src/chat-refinement.css', 'src/chat-polish.css',
  'src/chat-detail-pass.css', 'src/chat-fidelity.css', 'src/chat-conversation.css',
  'src/chat-components.css', 'src/chat-live-details.css', 'src/chat-stability.css', 'src/chat-artwork.css',
  'src/chat-prepaint.css', 'src/thread-tracker.css'].map(read).join('\n');
const documentCss = read('src/roboto-font.css') + '\n' + css;
const source = read('src/chat-view.js');
// Match the document selectors against the forum custom element in its shadow root.
const shadowCss = css.replace(/html((?:\[[^\]]+\])+)/g, ':host($1)');
const artwork = Object.fromEntries(['chat-light', 'chat-dark']
  .map(name => [name, 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'third-party/google-chat-artwork', name + '.png')).toString('base64')]));
artwork['chat-favicon'] = 'data:image/png;base64,' +
  fs.readFileSync(path.join(root, 'third-party/google-chat-artwork/chat-favicon.png')).toString('base64');
const js = source.replace("/* @gcv-shadow-css */ ''", () => JSON.stringify(shadowCss))
  .replace("/* @gcv-direct-css */ ''", () => JSON.stringify(read('src/chat-direct.css')))
  .replace('/* @gcv-artwork */ {}', () => JSON.stringify(artwork))
  .replace('/* @gcv-gye-menu-icons */ {}', () => JSON.stringify(JSON.parse(read('src/gye-menu-icons.json'))))
  .replace('/* @gcv-tracker-data */ null', () => read('src/thread-tracker-data.js').trim())
  .replace('/* @gcv-thread-tracker */ null', () => read('src/thread-tracker.js').trim());
if (!source.includes("/* @gcv-shadow-css */ ''") || !source.includes("/* @gcv-direct-css */ ''") || !source.includes('/* @gcv-artwork */ {}') ||
    !source.includes('/* @gcv-gye-menu-icons */ {}') || !source.includes('/* @gcv-tracker-data */ null') ||
    !source.includes('/* @gcv-thread-tracker */ null')) {
  throw new Error('A build placeholder was not found');
}
const licenses = [
  ['Google Chat Takeout HTML Exporter', 'third-party/google-chat-takeout-html-exporter-LICENSE.txt'],
  ['gchat-archive', 'third-party/gchat-archive-LICENSE.txt'],
  ['Google Material Icons', 'third-party/material-icons-LICENSE.txt'],
  ['Roboto', 'third-party/roboto-OFL.txt']
];
const notice = licenses.map(([name, file]) => name + '\n\n' + read(file).trim()).join('\n\n') +
  '\n\nGoogle Chat and Workspace artwork\n\n' +
  'Chat lockups and the official Chat favicon from Google-hosted assets. ' +
  'Google and Google Chat are trademarks of Google LLC. This project is independent of Google. ' +
  'Source URLs are recorded in THIRD_PARTY_NOTICES.md in the project.\n';
const manifest = JSON.parse(read('extension/manifest.json'));
const version = JSON.parse(read('package.json')).version;
const siteUrl = JSON.parse(read('site-config.json')).siteUrl.replace(/\/$/, '');
if (!/^https:\/\//.test(siteUrl)) throw new Error('siteUrl must be an HTTPS URL');
manifest.version = version;

// Embed CSS and notices so the userscript installs as a single file.
const metadata = [
  '// ==UserScript==',
  '// @name         Guard Their Eyes',
  '// @namespace    local.forum-chat-view',
  '// @version      ' + version,
  '// @homepageURL  ' + siteUrl + '/',
  '// @updateURL    ' + siteUrl + '/forum-chat-view.user.js',
  '// @downloadURL  ' + siteUrl + '/forum-chat-view.user.js',
  '// @description  Google Chat-inspired forum layout with light and dark themes.',
  '// @match        https://app.guardyoureyes.com/*',
  '// @noframes',
  '// @run-at       document-start',
  '// @inject-into  content',
  '// @grant        GM_addStyle',
  '// @grant        GM_getValue',
  '// @grant        GM_setValue',
  '// @grant        GM_xmlhttpRequest',
  '// @grant        GM_addValueChangeListener',
  '// @grant        GM_removeValueChangeListener',
  '// @grant        GM_notification',
  '// @grant        GM_openInTab',
  '// @connect      api.chat.app.guardyoureyes.com',
  '// @connect      app.forum.app.guardyoureyes.com',
  '// ==/UserScript=='
].join('\n');
const installStyles = `(function installChatStyles() {
  const css = ${JSON.stringify(documentCss)};
  try {
    if (typeof GM_addStyle === 'function') { GM_addStyle(css); return; }
  } catch (error) { console.warn('[Guard Their Eyes] GM_addStyle failed', error); }
  const install = () => {
    const parent = document.head || document.documentElement;
    if (!parent) return false;
    const style = document.createElement('style');
    style.textContent = css;
    parent.append(style);
    return true;
  };
  if (!install()) {
    const ready = new MutationObserver(() => { if (install()) ready.disconnect(); });
    ready.observe(document, { childList: true });
  }
})();`;
const start = `try {
${js}
} catch (error) {
  console.error('[Guard Their Eyes] Startup failed', error);
  const showError = () => {
    const notice = document.createElement('div');
    notice.textContent = 'Guard Their Eyes ${version} could not start. Check the userscript console.';
    notice.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:2147483647;background:#e8f0fe;color:#142b48;padding:12px;border:1px solid #747775;border-radius:12px;font:14px Arial,sans-serif';
    document.body?.append(notice);
  };
  if (document.body) showError();
  else document.addEventListener('DOMContentLoaded', showError, { once: true });
}`;
write('forum-chat-view.user.js', metadata + '\n\n/*\n' + notice +
  '\n*/\n\n' + installStyles + '\n\n' + start + '\n');

for (const browser of ['chrome', 'firefox']) {
  const browserManifest = structuredClone(manifest);
  if (browser === 'firefox') {
    browserManifest.background = { scripts: ['chat-service.js'] };
    browserManifest.browser_specific_settings = {
      gecko: { id: 'forum-chat-view@local.invalid', strict_min_version: '128.0' }
    };
  }
  const dir = 'dist/' + browser + '/';
  write(dir + 'manifest.json', JSON.stringify(browserManifest, null, 2) + '\n');
  write(dir + 'chat-view.js', js);
  write(dir + 'chat-service.js', 'const gcvTrackerData = ' + read('src/thread-tracker-data.js').trim() +
    ';\n' + read('src/chat-service.js') + '\n' + read('src/thread-tracker-worker.js'));
  fs.copyFileSync(path.join(root, 'third-party/google-chat-artwork/chat-favicon.png'),
    path.join(root, dir, 'tracker-icon.png'));
  write(dir + 'chat-view.css', documentCss);
  write(dir + 'THIRD_PARTY_NOTICES.txt', notice + '\n');
}
console.log('Built forum-chat-view.user.js and dist/{chrome,firefox}/');
