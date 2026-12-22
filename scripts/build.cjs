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
  'src/chat-components.css', 'src/chat-live-details.css', 'src/chat-stability.css', 'src/chat-artwork.css'].map(read).join('\n');
const documentCss = read('src/roboto-font.css') + '\n' + css;
const source = read('src/chat-view.js');
// Match the document selectors against the forum custom element in its shadow root.
const shadowCss = css.replace(/html((?:\[[^\]]+\])+)/g, ':host($1)');
const artwork = Object.fromEntries(['chat-light', 'chat-dark', 'calendar', 'keep', 'tasks', 'contacts']
  .map(name => [name, 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'third-party/google-chat-artwork', name + '.png')).toString('base64')]));
const js = source.replace("/* @gcv-shadow-css */ ''", () => JSON.stringify(shadowCss))
  .replace('/* @gcv-artwork */ {}', () => JSON.stringify(artwork));
if (!source.includes("/* @gcv-shadow-css */ ''") || !source.includes('/* @gcv-artwork */ {}')) {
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
  'Chat lockups and Workspace side-panel PNGs from Google-hosted assets. ' +
  'Google and Google Chat are trademarks of Google LLC. This project is independent of Google. ' +
  'Source URLs are recorded in THIRD_PARTY_NOTICES.md in the project.\n';
const manifest = JSON.parse(read('extension/manifest.json'));
const version = JSON.parse(read('package.json')).version;
manifest.version = version;

// Embed CSS and notices so the userscript installs as a single file.
const metadata = [
  '// ==UserScript==',
  '// @name         Guard Their Eyes',
  '// @namespace    local.forum-chat-view',
  '// @version      ' + version,
  '// @description  Google Chat-inspired forum layout with light and dark themes.',
  '// @match        https://app.guardyoureyes.com/*',
  '// @noframes',
  '// @run-at       document-idle',
  '// @inject-into  content',
  '// @grant        GM_addStyle',
  '// @grant        GM_getValue',
  '// @grant        GM_setValue',
  '// ==/UserScript=='
].join('\n');
const installStyles = `(function installChatStyles() {
  const css = ${JSON.stringify(documentCss)};
  try {
    if (typeof GM_addStyle === 'function') { GM_addStyle(css); return; }
  } catch (error) { console.warn('[Guard Their Eyes] GM_addStyle failed', error); }
  const style = document.createElement('style');
  style.textContent = css;
  (document.head || document.documentElement).append(style);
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
    browserManifest.browser_specific_settings = {
      gecko: { id: 'forum-chat-view@local.invalid', strict_min_version: '128.0' }
    };
  }
  const dir = 'dist/' + browser + '/';
  write(dir + 'manifest.json', JSON.stringify(browserManifest, null, 2) + '\n');
  write(dir + 'chat-view.js', js);
  write(dir + 'chat-view.css', documentCss);
  write(dir + 'THIRD_PARTY_NOTICES.txt', notice + '\n');
}
console.log('Built forum-chat-view.user.js and dist/{chrome,firefox}/');
