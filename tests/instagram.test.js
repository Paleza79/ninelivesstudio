import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/instagram.js';

function response() {
  return { headers: {}, setHeader(k, v) { this.headers[k] = v; },
    status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
}

test('Instagram endpoint protects credentials and handles unavailable feeds', async t => {
  const oldToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  const oldId = process.env.INSTAGRAM_USER_ID;
  const oldFetch = globalThis.fetch;
  t.after(() => {
    globalThis.fetch = oldFetch;
    for (const [name, value] of [['INSTAGRAM_ACCESS_TOKEN', oldToken], ['INSTAGRAM_USER_ID', oldId]]) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  });
  delete process.env.INSTAGRAM_ACCESS_TOKEN;
  let res = response();
  await handler({ method: 'GET' }, res);
  assert.equal(res.code, 503);
  process.env.INSTAGRAM_ACCESS_TOKEN = 'private-test-token';
  process.env.INSTAGRAM_USER_ID = '123';
  globalThis.fetch = async (url, options) => {
    assert.equal(url.hostname, 'graph.instagram.com');
    assert.equal(url.searchParams.has('access_token'), false);
    assert.equal(options.headers.Authorization, 'Bearer private-test-token');
    return { ok: true, json: async () => ({ data: [
      { id: '1', media_type: 'IMAGE', media_url: 'https://example.com/photo.jpg', permalink: 'https://www.instagram.com/p/one/', caption: 'Studio' },
      { id: '2', media_type: 'VIDEO', media_url: 'https://example.com/video.mp4', thumbnail_url: 'https://example.com/cover.jpg', permalink: 'https://www.instagram.com/reel/two/' },
      { id: '3', media_url: 'https://example.com/photo.jpg', permalink: 'javascript:alert(1)' },
    ], paging: { next: 'secret-token-in-next-page' } }) };
  };
  res = response();
  await handler({ method: 'GET' }, res);
  assert.equal(res.code, 200);
  assert.equal(res.body.posts.length, 2);
  assert.equal(res.body.posts[1].image, 'https://example.com/cover.jpg');
  assert.equal(JSON.stringify(res.body).includes('token'), false);
  globalThis.fetch = async () => ({ ok: false });
  res = response();
  await handler({ method: 'GET' }, res);
  assert.equal(res.code, 502);
  assert.equal(res.headers['Cache-Control'], 'no-store');
  res = response();
  await handler({ method: 'POST' }, res);
  assert.equal(res.code, 405);
});
