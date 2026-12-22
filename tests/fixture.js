// Local demonstration of the native site's navigation. No network requests.
document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || link.closest('#gcv-shell') || event.button || event.metaKey || event.ctrlKey) return;
  const url = new URL(link.href);
  if (url.origin !== location.origin) return;
  event.preventDefault();
  history.pushState({}, '', url.pathname + url.search);
  const content = document.getElementById('fixture-content');
  if (url.pathname === '/forum/search') {
    content.innerHTML = '<h1>Search</h1><form><input placeholder="Search threads and posts..."><button type="submit">Search</button></form>';
    content.querySelector('form').addEventListener('submit', e => e.preventDefault());
  } else if (url.pathname.startsWith('/forum/threads/')) {
    content.innerHTML = '<h1>Sample conversation</h1><section><div><h4>Example author</h4><div class="PostContent-root"><p>Sample message.</p></div><button type="button">Reply</button></div></section>';
  }
});
