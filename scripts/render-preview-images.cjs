// Render the real userscript UI against fictional, local-only forum data.
// Run npm run build first. Requires playwright-core and an installed Chromium.
// Set CHROME_PATH if Playwright cannot find its browser.
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const output = process.env.PREVIEW_OUTPUT_DIR || path.join(root, 'assets');
const fixture = read('tests/shadow-fixture.js');
const script = read('dist/chrome/chat-view.js');
const css = read('dist/chrome/chat-view.css');
const html = `<!doctype html><html><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Local forum preview</title></head><body><div id="root">
  <header class="MuiAppBar-root">Forum</header>
  <main><forum-page token="local-fixture"></forum-page></main></div></body></html>`;

async function preparePage(browser, view) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    colorScheme: 'dark'
  });
  await page.clock.setFixedTime(new Date('2026-12-22T15:00:00'));
  // Fulfill the document locally and block all other network requests.
  await page.route('**/*', route => route.request().isNavigationRequest()
    ? route.fulfill({ contentType: 'text/html', body: html }) : route.abort());
  await page.goto('https://app.guardyoureyes.com/forum/threads' +
    (view === 'thread' ? '/break-free/trying-again-day-1' : ''));
  await page.addStyleTag({ content: css + `
    body { margin: 0; font: 16px Arial, sans-serif; }
    main { padding-top: 64px; }
    .MuiAppBar-root { position: fixed; inset: 0 0 auto; height: 64px; background: white; }
  ` });
  await page.addScriptTag({ content: fixture });
  await page.evaluate(view => {
    const root = document.querySelector('forum-page').shadowRoot;
    const names = ['davidr82', 'AriM_27', 'stillworking', 'BenJ',
      'mlevin', 'NoahK', 'startingfresh'];
    const titles = ['Trying again - day 1', 'Checking in this week',
      'Back after a break', 'My story so far', 'A small win today',
      'Finding a routine that works'];
    const spaces = ['Break Free', 'Break Free', 'Introduce Yourself',
      'On the Way to 90-Days', 'On the Way to 90-Days', 'Break Free'];
    const tone = name => Math.max(0, names.indexOf(name)) % 4;

    const nav = root.querySelector('nav');
    nav.querySelector('a[href="/forum/profile"] p').textContent = 'SamR_27';
    nav.querySelector('a[href="/forum/categories/example"]').remove();
    for (const [label, slug] of [['Introduce Yourself', 'introduce-yourself'],
      ['Break Free', 'break-free'], ['On the Way to 90-Days', 'on-the-way-to-90-days']]) {
      const link = document.createElement('a');
      link.href = '/forum/categories/' + slug;
      const labelNode = document.createElement('p');
      labelNode.textContent = label;
      link.append(labelNode);
      nav.append(link);
    }

    if (view === 'list') {
      [...root.querySelectorAll('.rdt_TableRow')].forEach((row, i) => {
        if (i >= titles.length) { row.remove(); return; }
        const link = row.querySelector('a.MuiLink-root');
        link.textContent = titles[i];
        link.href = '/forum/threads/break-free/preview-' + i;
        row.querySelector('.MuiChip-label').textContent = spaces[i];
        const group = row.querySelector('.fixture-avatar-group');
        group.innerHTML = `<div class="fixture-profile-trigger" tabindex="0">
          <span class="UserAvatarWithOnlineIndicator-root fixture-avatar"
            data-preview-tone="${tone(names[i])}">${names[i][0].toUpperCase()}</span></div>`;
        row.querySelector('[id^="cell-Activity-"]').textContent = ['12m', '36m', '1h', '2h', '3h', '4h'][i];
        row.querySelector('[id^="cell-Replies-"]').textContent = [48, 19, 7, 126, 32, 14][i];
      });
      root.querySelector('.rdt_pagination span').textContent = '1 - 6 of 10,315';
    } else {
      const heading = root.querySelector('h1');
      heading.textContent = titles[0];
      heading.parentElement.parentElement.nextElementSibling.querySelector('button').textContent = titles[0];
      const list = root.querySelector('.support-grid > div');
      const entries = [
        [names[0], 'Been away from the forum for a bit. Things were going well for a while, but I had a rough week. Figured I’d check in again.'],
        [names[1], 'Glad you posted. Was there anything that helped when things were going well?'],
        [names[0], 'Having a plan for the evenings helped. I got busy and stopped keeping track.'],
        [names[2], 'I’ve had that happen too. It’s easier for me when I keep it simple.'],
        [names[4], 'Do you still have your old plan written down?'],
        [names[0], 'Yeah, I’m going to look at it tonight and pick one thing to start with.'],
        ['Morgan', 'Good to see you back. Hope this week goes well.']
      ];
      const times = ['12:45 PM', '12:47 PM', '1:03 PM', '1:12 PM', '1:14 PM', '1:18 PM', '1:20 PM'];
      list.innerHTML = entries.map(([name, text], i) => {
        const post = message(name, text)
          .replaceAll('Morgan', 'SamR_27').replaceAll('12:45 PM', times[i])
          .replaceAll('/forum/users/1', '/forum/users/' + (i + 100));
        return post;
      }).join('') + '<button class="native-reply">Reply to thread</button>';
      [...list.querySelectorAll('.PostRow-root')].forEach((post, i) => {
        const avatar = post.querySelector('.fixture-avatar');
        avatar.classList.add('UserAvatarWithOnlineIndicator-root');
        avatar.textContent = avatar.textContent.toUpperCase();
        avatar.dataset.previewTone = tone(entries[i][0]);
        post.children[3].querySelectorAll('p,hr').forEach(node => node.remove());
        post.querySelector('button[aria-label="1 reply"]')?.remove();
      });
    }

    const style = document.createElement('style');
    style.textContent = `
      .fixture-avatar { background: #c5dbf4 !important; color: #19344f !important; font: 500 17px Arial !important; }
      [data-preview-tone="1"] { background: #decdf1 !important; color: #38294c !important; }
      [data-preview-tone="2"] { background: #c5e8d9 !important; color: #193e31 !important; }
      [data-preview-tone="3"] { background: #f3d6b8 !important; color: #50351d !important; }
      .rdt_TableRow { display: flex; align-items: center; position: relative; }
      .rdt_TableRow > [role=cell] { box-sizing: border-box; }
      .PostContent-root p { margin: 0; }
      .PostRow-root .fixture-avatar { width: 40px !important; height: 40px !important; }
      .PostRow-root h4, .PostRow-root small { margin: 0; }
      .PostRow-root h4 a { font-size: 14px; }
      .message-actions, .PostRow-root .MuiDivider-root { display: none !important; }
      .support-grid { display: grid !important; grid-template-columns: 1fr 200px !important; }
      .PostRow-root .PostContent-root { width: fit-content; }
    `;
    root.append(style);

    // Supply only synthetic account and direct-message metadata to the userscript.
    window.fetch = async (_url, opts) => {
      const query = JSON.parse(opts?.body || '{}');
      const users = names.map((username, i) => ({ id: i + 1, username }));
      const data = query.operationName === 'MyConversations'
        ? { myConversations: users.map((user, i) => ({
          id: i + 1, type: 'Direct', unreadMessageCount: i === 1 ? 2 : 0,
          conversationToUser: { isHidden: false },
          participants: [{ id: 42, username: 'SamR_27' }, user]
        })) }
        : { currentUser: { id: 42, username: 'SamR_27' } };
      return new Response(JSON.stringify({ data }), { status: 200,
        headers: { 'Content-Type': 'application/json' } });
    };
  }, view);
  await page.addScriptTag({ content: script });
  await page.waitForSelector('#gcv-shell .gcv-direct-link');
  await page.waitForFunction(view => {
    const root = document.querySelector('forum-page').shadowRoot;
    return document.documentElement.hasAttribute('data-gcv-active') &&
      root.querySelectorAll(view === 'list' ? '[data-gcv-row]' : '[data-gcv-message]').length >= 6;
  }, view);
  await page.waitForTimeout(700);
  return page;
}

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });
  try {
    for (const [view, file] of [['list', 'forum-list.png'], ['thread', 'conversation.png']]) {
      const page = await preparePage(browser, view);
      await page.screenshot({ path: path.join(output, file) });
      await page.close();
      console.log('Rendered ' + file);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
