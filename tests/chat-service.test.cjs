const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function worker(fetch) {
  let listener;
  const runtime = { id: 'test-extension', onMessage: { addListener(fn) { listener = fn; } } };
  const source = fs.readFileSync(path.join(__dirname, '../src/chat-service.js'), 'utf8');
  vm.runInNewContext(source, { chrome: { runtime }, URL, AbortSignal, fetch });
  return listener;
}

test('chat worker accepts only fixed read-only requests from the forum', async () => {
  const calls = [];
  const listen = worker(async (url, options) => {
    calls.push({ url, options });
    return { ok: true, json: async () => ({ data: { myConversations: [] } }) };
  });
  const message = { type: 'gcv-chat-conversations', token: 'test-token', offset: 20 };
  const sender = { id: 'test-extension', url: 'https://app.guardyoureyes.com/forum/threads' };
  for (const invalid of [
    { ...sender, id: 'other' }, { ...sender, url: 'https://example.com/forum/threads' }
  ]) assert.equal(listen(message, invalid, () => assert.fail('unexpected response')), false);
  assert.equal(listen({ ...message, offset: -1 }, sender, () => assert.fail()), false);
  const result = await new Promise(resolve => assert.equal(listen(message, sender, resolve), true));
  assert.equal(result.ok, true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://api.chat.app.guardyoureyes.com/graphql');
  assert.equal(calls[0].options.headers.authorization, 'Bearer test-token');
  assert.equal(calls[0].options.redirect, 'error');
  const { query, variables } = JSON.parse(calls[0].options.body);
  assert.match(query, /myConversations\(limit: \$limit, offset: \$offset/);
  assert.deepEqual(variables, { limit: 20, offset: 20 });
  assert.doesNotMatch(query, /currentUser|mutation|body|email/);
});

test('first-page chat requests omit the zero offset', async () => {
  let body;
  const listen = worker(async (url, options) => {
    body = JSON.parse(options.body);
    return { ok: true, json: async () => ({ data: { myConversations: [] } }) };
  });
  await new Promise(resolve => listen(
    { type: 'gcv-chat-conversations', token: 'test-token', offset: 0 },
    { id: 'test-extension', url: 'https://app.guardyoureyes.com/forum/threads' }, resolve));
  assert.deepEqual(body.variables, { limit: 20 });
});

test('chat account is requested separately through a fixed read-only query', async () => {
  const calls = [];
  const listen = worker(async (url, options) => {
    calls.push(options);
    return { ok: true, json: async () => ({ data: { currentUser: { id: 4 } } }) };
  });
  const sender = { id: 'test-extension', url: 'https://app.guardyoureyes.com/forum/threads' };
  const message = { type: 'gcv-chat-account', token: 'test-token', offset: 0 };
  assert.equal(listen({ ...message, offset: 20 }, sender, () => assert.fail()), false);
  assert.equal((await new Promise(resolve => listen(message, sender, resolve))).ok, true);
  const query = JSON.parse(calls[0].body).query;
  assert.match(query, /currentUser\s*\{\s*id username\s*\}/);
  assert.doesNotMatch(query, /myConversations|mutation/);
});

test('chat worker reports failed requests without exposing credentials', async () => {
  const listen = worker(async () => { throw new Error('network failure'); });
  const result = await new Promise(resolve => listen(
    { type: 'gcv-chat-conversations', token: 'secret', offset: 0 },
    { id: 'test-extension', url: 'https://app.guardyoureyes.com/forum/threads' }, resolve));
  assert.equal(result.ok, false);
  assert.equal(JSON.stringify(result).includes('secret'), false);
});
