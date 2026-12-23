(function createThreadTrackerData() {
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
})()
