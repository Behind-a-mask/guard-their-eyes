// The extension worker makes the same read-only request as the GYE chat
// client. Only the forum content script may ask for conversation metadata.
const runtime = (globalThis.browser || globalThis.chrome).runtime;
const endpoint = 'https://api.chat.app.guardyoureyes.com/graphql';

runtime.onMessage.addListener((message, sender, respond) => {
  let origin = '';
  try {
    const url = new URL(sender.url);
    if (url.origin === 'https://app.guardyoureyes.com') origin = url.origin;
  } catch (_) { /* Reject messages without a forum URL. */ }
  const accountOnly = message?.type === 'gcv-chat-account';
  if (!origin || sender.id !== runtime.id || (!accountOnly && message?.type !== 'gcv-chat-conversations') ||
      typeof message.token !== 'string' || !message.token ||
      !Number.isSafeInteger(message.offset) || message.offset < 0 || message.offset > 100000 ||
      message.offset % 20 !== 0 || (accountOnly && message.offset !== 0)) return false;

  const query = accountOnly ? 'query ForumChatViewChatAccount { currentUser { id username } }'
    : `query MyConversations($limit: Int!, $offset: Int, $searchTerm: String) {
    myConversations(limit: $limit, offset: $offset, searchTerm: $searchTerm) {
      id type unreadMessageCount
      conversationToUser { isHidden }
      participants { id username }
    }
  }`;
  const variables = accountOnly ? undefined : { limit: 20, ...(message.offset > 0 ? { offset: message.offset } : {}) };
  fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', authorization: 'Bearer ' + message.token },
    body: JSON.stringify({ operationName: accountOnly ? 'ForumChatViewChatAccount' : 'MyConversations', query, variables }),
    credentials: 'omit',
    redirect: 'error',
    signal: AbortSignal.timeout(15000)
  }).then(async response => {
    if (!response.ok) return { ok: false, status: response.status };
    return { ok: true, data: await response.json() };
  }).then(respond, () => respond({ ok: false }));
  return true;
});
