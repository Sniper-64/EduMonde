import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import handler, { MAX_MESSAGES, MAX_TOKENS } from '../netlify/functions/chat.mts';

const realFetch = globalThis.fetch;
let calls: { url: string; init: RequestInit }[] = [];

function mockUpstream(status = 200, body: unknown = { choices: [{ message: { content: 'hi' } }] }, headers: Record<string, string> = {}) {
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, init });
    return new Response(JSON.stringify(body), { status, headers });
  }) as typeof fetch;
}

const post = (body: unknown) =>
  handler(new Request('http://localhost/api/chat', { method: 'POST', body: typeof body === 'string' ? body : JSON.stringify(body) }));

const ok = { messages: [{ role: 'user', content: 'Hello' }], max_tokens: 100 };

beforeEach(() => {
  calls = [];
  process.env.AI_API_KEY = 'secret-test-key';
  delete process.env.AI_API_URL;
  delete process.env.AI_MODEL;
  mockUpstream();
});
afterEach(() => { globalThis.fetch = realFetch; });

test('forwards messages with the server key and returns the provider reply', async () => {
  const res = await post(ok);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { choices: [{ message: { content: 'hi' } }] });
  assert.equal(calls.length, 1);
  assert.equal((calls[0].init.headers as Record<string, string>).Authorization, 'Bearer secret-test-key');
  const sent = JSON.parse(calls[0].init.body as string);
  assert.deepEqual(sent.messages, ok.messages);
  assert.equal(sent.max_tokens, 100);
});

test('never returns the key to the browser', async () => {
  mockUpstream(401, { error: { message: 'bad key' } });
  const res = await post(ok);
  const text = await res.text();
  assert.ok(!text.includes('secret-test-key'));
  assert.ok(![...res.headers.values()].some(v => v.includes('secret-test-key')));
});

test('uses AI_API_URL and AI_MODEL from the environment', async () => {
  process.env.AI_API_URL = 'https://example.test/v1/chat/completions';
  process.env.AI_MODEL = 'my-model';
  await post(ok);
  assert.equal(calls[0].url, 'https://example.test/v1/chat/completions');
  assert.equal(JSON.parse(calls[0].init.body as string).model, 'my-model');
});

test('visitor cannot choose the model, and max_tokens is capped', async () => {
  await post({ ...ok, model: 'expensive-model', max_tokens: 999999 });
  const sent = JSON.parse(calls[0].init.body as string);
  assert.notEqual(sent.model, 'expensive-model');
  assert.equal(sent.max_tokens, MAX_TOKENS);
});

test('strips extra fields from messages', async () => {
  await post({ messages: [{ role: 'user', content: 'x', name: 'injected', tool_calls: [] }] });
  assert.deepEqual(JSON.parse(calls[0].init.body as string).messages, [{ role: 'user', content: 'x' }]);
});

test('rejects non-POST requests', async () => {
  const res = await handler(new Request('http://localhost/api/chat'));
  assert.equal(res.status, 405);
  assert.equal(calls.length, 0);
});

test('returns 500 when the server has no key', async () => {
  delete process.env.AI_API_KEY;
  const res = await post(ok);
  assert.equal(res.status, 500);
  assert.equal(calls.length, 0);
});

test('rejects bad input without calling the provider', async () => {
  const bad = [
    'not json',
    {},
    { messages: [] },
    { messages: 'hello' },
    { messages: [{ role: 'user' }] },
    { messages: [{ role: 'user', content: 42 }] },
    { messages: Array(MAX_MESSAGES + 1).fill({ role: 'user', content: 'x' }) },
    { messages: [{ role: 'user', content: 'x'.repeat(100_001) }] },
  ];
  for (const body of bad) {
    const res = await post(body);
    assert.equal(res.status, 400, `expected 400 for ${JSON.stringify(body).slice(0, 60)}`);
  }
  assert.equal(calls.length, 0);
});

test('passes rate-limit status and Retry-After through so the app can wait and retry', async () => {
  mockUpstream(429, { error: { message: 'quota' } }, { 'retry-after': '7' });
  const res = await post(ok);
  assert.equal(res.status, 429);
  assert.equal(res.headers.get('retry-after'), '7');
});

test('returns 502 when the provider is unreachable', async () => {
  globalThis.fetch = (async () => { throw new TypeError('network down'); }) as typeof fetch;
  const res = await post(ok);
  assert.equal(res.status, 502);
});
