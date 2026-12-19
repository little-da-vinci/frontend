import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  escapeHtml,
  fail,
  htmlResponse,
  isHtmxRequest,
  jsonErrorResponse,
  jsonResponse,
  ok,
  readJsonObject,
} from './index.ts';

await describe('escapeHtml', async () => {
  await it('escapes &, <, >, ", and single quotes while preserving plain text', () => {
    assert.equal(
      escapeHtml(`<script>"alert" & 'xss'</script>`),
      '&lt;script&gt;&quot;alert&quot; &amp; &#39;xss&#39;&lt;/script&gt;',
    );
    assert.equal(escapeHtml('Xin chào Giảng viên 123'), 'Xin chào Giảng viên 123');
  });
});

await describe('htmlResponse', async () => {
  await it('sets HTML content-type, status, and optional extra headers', async () => {
    const res = htmlResponse('<p>OK</p>', 201, { 'HX-Reswap': 'none' });
    assert.equal(res.status, 201);
    assert.equal(res.headers.get('Content-Type'), 'text/html; charset=utf-8');
    assert.equal(res.headers.get('HX-Reswap'), 'none');
    assert.equal(await res.text(), '<p>OK</p>');
  });

  await it('defaults to HTTP 200', () => {
    const res = htmlResponse('<div>Hi</div>');
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('Content-Type'), 'text/html; charset=utf-8');
  });
});

await describe('isHtmxRequest', async () => {
  await it('returns true only when HX-Request header is "true"', () => {
    const htmxReq = new Request('https://example.com/api/test', {
      headers: { 'HX-Request': 'true' },
    });
    const falseReq = new Request('https://example.com/api/test', {
      headers: { 'HX-Request': 'false' },
    });
    const plainReq = new Request('https://example.com/api/test');

    assert.equal(isHtmxRequest(htmxReq), true);
    assert.equal(isHtmxRequest(falseReq), false);
    assert.equal(isHtmxRequest(plainReq), false);
  });
});

await describe('jsonResponse', async () => {
  await it('serializes body as JSON with UTF-8 content-type and status', async () => {
    const extra = new Headers({ 'X-Custom': '1' });
    const res = jsonResponse({ ok: true, msg: 'Xin chào' }, 202, extra);
    assert.equal(res.status, 202);
    assert.equal(res.headers.get('Content-Type'), 'application/json; charset=utf-8');
    assert.equal(res.headers.get('X-Custom'), '1');
    assert.deepEqual(await res.json(), { ok: true, msg: 'Xin chào' });
  });
});

await describe('readJsonObject', async () => {
  await it('parses JSON objects and rejects arrays, primitives, and invalid JSON', async () => {
    const makeReq = (body: string) =>
      new Request('https://example.com/api/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      });

    assert.deepEqual(await readJsonObject(makeReq('{"a":1,"b":"x"}')), { a: 1, b: 'x' });
    assert.equal(await readJsonObject(makeReq('[1,2]')), null);
    assert.equal(await readJsonObject(makeReq('"hello"')), null);
    assert.equal(await readJsonObject(makeReq('null')), null);
    assert.equal(await readJsonObject(makeReq('{invalid')), null);
  });
});

await describe('ApiResponse helpers', async () => {
  await it('builds void and data success objects cleanly', () => {
    assert.deepEqual(ok(), { ok: true });
    assert.deepEqual(ok({ id: 'u1' }), { ok: true, data: { id: 'u1' } });
  });

  await it('builds failures with optional code and serializes JSON errors', async () => {
    const simple = fail(400, 'Bad input');
    assert.deepEqual(simple, { ok: false, status: 400, error: 'Bad input' });

    const coded = fail(403, 'Forbidden', 'FORBIDDEN');
    assert.deepEqual(coded, { ok: false, status: 403, error: 'Forbidden', code: 'FORBIDDEN' });

    const res = jsonErrorResponse(coded);
    assert.equal(res.status, 403);
    assert.deepEqual(await res.json(), { error: 'Forbidden', code: 'FORBIDDEN' });

    const simpleRes = jsonErrorResponse(simple);
    assert.equal(simpleRes.status, 400);
    assert.deepEqual(await simpleRes.json(), { error: 'Bad input' });
  });
});
