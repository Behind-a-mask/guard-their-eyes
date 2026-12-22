// Local stand-in for the forum's open shadow root and native controls.
const shadow = document.querySelector('forum-page').attachShadow({ mode: 'open' });
const thread = location.pathname.startsWith('/forum/threads/');
const posts = location.pathname === '/forum/posts';
const category = location.pathname.startsWith('/forum/categories/');
const icons = {
  Quote: 'M6 7h6v6H8c0 2 1 3 3 4l-1 2c-4-2-6-5-6-9V7zm9 0h6v6h-4c0 2 1 3 3 4l-1 2c-4-2-6-5-6-9V7z',
  Reply: 'M10 9V5l-7 7 7 7v-4c5 0 8 2 11 5-1-6-4-11-11-11z',
  'More actions': 'M12 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  Like: 'M1 21h4V9H1zm22-11c0-1-1-2-2-2h-6l1-5-1-1-7 8v10h11c1 0 2-1 2-2z',
  'Copy link': 'M3 12a5 5 0 0 1 5-5h4v2H8a3 3 0 0 0 0 6h4v2H8a5 5 0 0 1-5-5zm7-1h4v2h-4zm2-4h4a5 5 0 0 1 0 10h-4v-2h4a3 3 0 0 0 0-6h-4z',
  Report: 'M5 3h10l-1 3h6l-3 6H7v9H5z',
  '1 reply': 'M3 4h18v14H8l-5 4z'
};
const action = label => `<button type="button" aria-label="${label}" title="${label}"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${icons[label]}"/></svg><span>${label}</span></button>`;
const message = (name, text, quote = '') => {
  const userId = name === 'Morgan' ? '42' : '1';
  const avatar = `<div class="fixture-profile-trigger" tabindex="0" data-name="${name}"><span class="fixture-avatar">${name[0]}</span></div>`;
  const author = quote
    ? `<div><div><h4><a href="/forum/users/${userId}">${name}</a></h4><button><span class="Button-label"><p>Alex</p></span></button><span></span><small>12:45 PM</small></div></div>`
    : `<div><h4><a href="/forum/users/${userId}">${name}</a></h4><small>12:45 PM</small></div>`;
  const body = `<div class="PostContent-root">${quote ? `<div class="QuoteFrame-root"><div class="QuoteFrame-head"><svg aria-hidden="true" width="20" height="20"></svg>Quote by @Alex on Dec 16, 2026</div><p>${quote}</p></div>` : ''}<p>${text}</p></div>`;
  const actions = `<div class="message-actions">${['Like', 'Copy link', 'Quote', 'Report', 'Reply', ...(quote ? [] : ['1 reply'])].map(action).join('')}</div>`;
  if (thread) return `<div class="PostRow-root" style="display:grid;grid-template-areas:'avatar header' 'avatar content' 'avatar footer';grid-template-columns:32px 1fr">
    ${avatar}${author}<div>${body}</div><div><hr class="MuiDivider-root">
    <p>The following user liked this post: <a href="/forum/users/morgan">Morgan</a></p>${actions}</div></div>`;
  return `<div class="PostRow-root">${avatar}${author}<div>${body}</div>${actions}</div>`;
};
const participantGroup = () => `<div class="fixture-avatar-group">${['A', 'B', 'C'].map((name, index) =>
  `<div class="fixture-profile-trigger" tabindex="0" data-name="${name}"><span class="UserAvatarWithOnlineIndicator-root fixture-avatar" style="width:${index ? 28 : 40}px;height:${index ? 28 : 40}px">${name}</span></div>`).join('')}
  <span class="MuiTypography-caption">+2</span></div>`;
const row = (title, space, count, activity = '1h') => `<div role="row" id="row-${count}" class="rdt_TableRow">
  <div role="cell" id="cell-Threads-${count}" class="MuiTableCell"><div><div><span><a class="MuiLink-root" href="/forum/threads/preview-thread?preview=shadow">${title}</a></span></div>${space ? `<div class="MuiChip-root"><span class="MuiChip-label">${space}</span></div>` : ''}</div></div>
  <div role="cell" id="cell-Participants-${count}">${participantGroup()}</div><div role="cell" id="cell-Replies-${count}">${count}</div>
  <div role="cell" id="cell-Views-${count}">96</div><div role="cell" id="cell-Activity-${count}">${activity}</div>
  </div>`;
shadow.innerHTML = `
  <style>
    .layout { display: grid; grid-template-columns: 250px minmax(0, 1fr); }
    .sidebar { position: fixed; top: 92px; width: 250px; }
    nav a { display: block; padding: 8px; }
    .content { padding: 40px; min-height: 90vh; background: white; }
    [role="row"] { display: flex; padding: 12px; }
    .native-message-body, .native-meta, .message-actions { display: flex; gap: 12px; }
    .native-message-body { flex-direction: column; }
    .fixture-avatar { display: grid; place-items: center; width: 36px; height: 36px; border-radius: 50%; background: #d3e3fd; color: #123; }
    .fixture-avatar-group { display: flex; align-items: center; }
    .fixture-avatar-group > :not(:first-child) { margin-left: -12px; }
    h4, p { margin: 0; }
    .support-grid { display: grid; grid-template-columns: 1fr 200px; }
    .ExpandableModal-root { background: white; display: flex; flex-direction: column; padding: 16px; }
    .tiptap { min-height: 100px; }
    .tiptap:empty::before { content: "Enter your reply here…"; color: var(--gcv-muted); }
    .MuiPaper-root { padding: 39px; background: white; }
    .list-panel { border: 1px solid #ebeff8; }
    .rdt_pagination { display: flex; justify-content: flex-end; align-items: center; gap: 8px; background: white; padding: 8px; }
    .Autocomplete-trigger { background: white; border: 1px solid #ebeff8; padding: 15px; }
    .MuiTabs-root, .filter-controls { display: flex; align-items: center; gap: 8px; }
    [data-native-filter] { display: flex; align-items: center; gap: 8px; }
    h3 { margin: 0; }
  </style>
  <div class="layout">
    <div class="sidebar"><div><nav>
      <a href="/forum/threads">Recent Threads</a>
      <a href="/forum/threads?filter=unread">Unread Threads</a>
      <a href="/forum/threads?filter=mine">My Threads</a>
      <a href="/forum/posts">Recent Posts</a>
      <a href="/forum/posts?filter=mine">My Posts</a>
      <a href="/forum/search">Search</a>
      <a href="/forum/categories/example">Example space</a>
      <a href="/forum/categories">All Categories</a>
      <a href="/forum/profile"><p>Morgan</p></a>
    </nav><button>Create New Thread</button></div></div>
    <div class="content"><div>
    ${thread ? `
      <header><nav><a href="/forum/threads">Threads</a><a href="/forum/categories/example">Example space</a></nav>
        <div><h1>Sample conversation</h1><button aria-label="More actions">More</button></div></header>
      <div><div><button>Sample conversation</button></div></div>
      <div class="support-grid"><div>
        ${message('Alex', 'A sample message with enough text to show the conversation layout.')}
        ${message('Morgan', 'Here is a reply in the thread.', 'Alex: A sample message')}
        ${message('Alex', 'The native reply controls remain available.')}
        <button class="native-reply">Reply to thread</button>
      </div><aside>Thread navigation</aside></div>` : posts ? `
      <div><h3>My Posts</h3><button class="MuiButton-outlined">Latest</button><button class="MuiButton-outlined">Top</button></div>
      <div class="support-grid"><div>
        ${message('Morgan', 'A sample post in the list.')}
        ${message('Morgan', 'A second sample post.')}
      </div><aside><h5>Most helpful</h5>Example leaderboard</aside></div>` : `
      ${category ? '<nav class="MuiBreadcrumbs-root"><a href="/forum/categories">All Categories</a> / Example space</nav>'
        : '<section><h1>Welcome to Forum</h1><div class="InfoCard-root">Posts</div></section>'}
      <div class="MuiPaper-root">
        <div data-native-filter><h3>${category ? 'Example space' : 'Recent Threads'}</h3>
          <div class="MuiTabs-root" role="tablist"><button class="MuiTab-root" role="tab">Latest</button><button class="MuiTab-root" role="tab">Top</button></div>
          <div class="filter-controls"><div class="MuiFormControl-root"><button class="Autocomplete-trigger">Categories (0/5)</button></div><button class="MuiIconButton-root" aria-label="Search threads">Search</button></div>
        </div>
        <div class="native-list-frame"><div class="list-panel"><div class="rdt_responsiveWrapper"><div class="rdt_wrapper"><div role="table" class="rdt_Table">
          ${row('Sample conversation', category ? '' : 'Example space', 12, 'just now')}${row('Another conversation', category ? '' : 'Discussion', 8, '1m')}${row('A third conversation', 'Example space', 3, '2d')}
          ${row('A longer conversation about the community', 'Discussion', 24, '3d')}${row('Notes for new members', 'Example space', 6, '4d')}
          ${row('Weekly check-in', 'Discussion', 15, '1w')}${row('A question for everyone', 'Example space', 9, '1mo')}
        </div></div></div><div class="rdt_pagination"><span>1 - 7 of 103</span>
          <button class="MuiIconButton-root" aria-label="Previous Page">‹</button><button class="MuiIconButton-root" aria-label="Next Page">›</button>
        </div></div></div>
      </div>`}
    </div></div>
  </div>`;

shadow.addEventListener('click', event => {
  if (event.target.matches('.native-reply')) {
    const overlay = document.createElement('div');
    overlay.innerHTML = '<div class="ExpandableModal-root"><header class="ExpandableModal-header"><div>Thread</div><button aria-label="Expand editor"><svg width="20" height="20" viewBox="0 0 24 24"><path fill="currentColor" d="M4 4h7v2H6v5H4zm9 0h7v7h-2V6h-5zM4 13h2v5h5v2H4zm14 0h2v7h-7v-2h5z"/></svg></button></header><div class="ExpandableModal-content"><div class="MuiPaper-root"><div class="fixture-toolbar"><button aria-label="Text style">Text style</button><button aria-label="Bold">Bold</button><button aria-label="Italic">Italic</button><button aria-label="Underline">Underline</button><button aria-label="Strikethrough">Strikethrough</button><button aria-label="Bullet list">Bullet list</button><button aria-label="Numbered list">Numbered list</button><button aria-label="Emoji">Emoji</button><button aria-label="Insert image">Insert image</button><button aria-label="Link">Link</button><button aria-label="Spoiler">Spoiler</button><button aria-label="Attach file">Attach file</button></div><div class="tiptap" contenteditable="true" role="textbox" aria-label="Reply text"></div></div></div><footer class="ExpandableModal-footer"><div><button>Save as a draft</button></div><div class="fixture-draft-status"><div><p>Draft saved</p></div></div><div class="fixture-send-controls"><button class="cancel">Cancel</button><button>Reply</button></div></footer></div>';
    shadow.append(overlay);
    overlay.querySelector('.cancel').addEventListener('click', () => overlay.remove());
  }
});

// A native-style interactive profile tooltip for the hover preview.
let profileTrigger = null, profilePortal = null, hideProfileTimer;
function showFixtureProfile(trigger) {
  clearTimeout(hideProfileTimer);
  if (trigger === profileTrigger) return;
  profilePortal?.remove();
  profileTrigger?.removeAttribute('aria-labelledby');
  profileTrigger = trigger;
  const name = trigger.dataset.name;
  profilePortal = document.createElement('div');
  profilePortal.style.cssText = 'position:relative;z-index:1301';
  profilePortal.innerHTML = `<div class="MuiTooltip-popper" id="fixture-profile-card" role="tooltip">
    <div class="MuiTooltip-tooltip"><div class="MuiPaper-root">
      <div class="MuiBox-root"></div>
      <div class="MuiBox-root">
        <span class="UserAvatarWithOnlineIndicator-root fixture-avatar" style="width:60px;height:60px">${name[0]}</span>
        <div class="MuiBox-root"><h4>${name}</h4><span class="MuiChip-root">Member</span></div>
        <div class="MuiBox-root"><div>Last online · Recently</div><div>Member since · 2024</div>
          <div>Threads · 12</div><div>Replies · 48</div></div>
        <div class="MuiPaper-root">Streak · Hidden</div>
        <a class="MuiButton-root" href="/forum/users/example">Send a message</a>
      </div>
    </div></div></div>`;
  trigger.setAttribute('aria-labelledby', 'fixture-profile-card');
  shadow.append(profilePortal);
}
function hideFixtureProfile() {
  hideProfileTimer = setTimeout(() => {
    profilePortal?.remove();
    profileTrigger?.removeAttribute('aria-labelledby');
    profileTrigger = profilePortal = null;
  }, 180);
}
shadow.addEventListener('pointerover', event => {
  const trigger = event.target.closest('.fixture-profile-trigger');
  if (trigger) showFixtureProfile(trigger);
  else if (profilePortal?.contains(event.target)) clearTimeout(hideProfileTimer);
});
shadow.addEventListener('pointerout', event => {
  if ((profileTrigger?.contains(event.target) || profilePortal?.contains(event.target)) &&
      !profileTrigger?.contains(event.relatedTarget) && !profilePortal?.contains(event.relatedTarget)) hideFixtureProfile();
});
shadow.addEventListener('focusin', event => {
  const trigger = event.target.closest('.fixture-profile-trigger');
  if (trigger) showFixtureProfile(trigger);
});
shadow.addEventListener('focusout', event => {
  if (!profileTrigger?.contains(event.relatedTarget) && !profilePortal?.contains(event.relatedTarget)) hideFixtureProfile();
});

// Optional long-thread preview for checking scroll behavior with transient UI.
if (thread && new URLSearchParams(location.search).has('stress')) {
  const list = shadow.querySelector('.support-grid > div');
  for (let i = 0; i < 80; i++) {
    list.insertAdjacentHTML('beforeend', message(i % 2 ? 'Alex' : 'Morgan', 'Sample message ' + (i + 1) + ' for scroll testing.'));
  }
  const metrics = document.createElement('output');
  metrics.id = 'fixture-scroll-metrics';
  metrics.hidden = true;
  document.body.append(metrics);
  const query = shadow.querySelectorAll.bind(shadow);
  let scans = 0, scrolls = 0, lastTooltip = 0;
  shadow.querySelectorAll = (selector, ...args) => {
    if (selector === '.PostContent-root') metrics.dataset.scans = String(++scans);
    return query(selector, ...args);
  };
  metrics.dataset.scans = '0';
  addEventListener('scroll', () => {
    metrics.dataset.scrolls = String(++scrolls);
    if (performance.now() - lastTooltip < 60) return;
    lastTooltip = performance.now();
    const tooltip = document.createElement('div');
    tooltip.className = 'MuiTooltip-popper';
    document.body.append(tooltip);
    setTimeout(() => tooltip.remove(), 40);
  }, { passive: true });
}
