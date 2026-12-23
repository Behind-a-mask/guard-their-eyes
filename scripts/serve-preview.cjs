// Serve a loopback-only install and update URL for local testing.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const port = Number(process.env.PORT || 18766);
const base = 'http://127.0.0.1:' + port;

http.createServer((request, response) => {
  const pathname = new URL(request.url, base).pathname;
  const image = [
    '/assets/tampermonkey.png',
    '/assets/violentmonkey.png',
    '/assets/forum-list.png',
    '/assets/conversation.png',
    '/assets/classic-account.png',
    '/assets/guard-their-eyes.svg'
  ].includes(pathname);
  if (!['GET', 'HEAD'].includes(request.method) ||
      (!image && !['/', '/index.html', '/forum-chat-view.user.js'].includes(pathname))) {
    response.writeHead(404).end();
    return;
  }
  const script = pathname === '/forum-chat-view.user.js';
  let content;
  try {
    content = image ? fs.readFileSync(path.join(root, pathname))
      : fs.readFileSync(path.join(root, script ? 'forum-chat-view.user.js' : 'index.html'), 'utf8');
    if (script) {
      content = content.replace(/^(\/\/ @homepageURL\s+).*$/m, '$1' + base + '/')
        .replace(/^(\/\/ @(?:updateURL|downloadURL)\s+).*$/gm, '$1' + base + '/forum-chat-view.user.js');
    }
  } catch (_) {
    response.writeHead(500).end('Build the userscript first.');
    return;
  }
  response.writeHead(200, {
    'Content-Type': image ? (pathname.endsWith('.svg') ? 'image/svg+xml' : 'image/png') : script ? 'application/javascript; charset=utf-8' : 'text/html; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  response.end(request.method === 'HEAD' ? undefined : content);
}).listen(port, '127.0.0.1', () => {
  process.stdout.write('Local userscript install: ' + base + '/forum-chat-view.user.js\n');
});
