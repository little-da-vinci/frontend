import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  adminOobToastResponse,
  getAdminToastClass,
  isHtmxRequest,
  readAdminRequestBody,
  renderAdminToastOobHtml,
  respondAdminError,
} from './admin-http.ts';

await describe('isHtmxRequest', async () => {
  await it('returns true only when HX-Request header is "true"', () => {
    const htmxReq = new Request('https://example.com/api/admin/invites', {
      headers: { 'HX-Request': 'true' },
    });
    const plainReq = new Request('https://example.com/api/admin/invites');

    assert.equal(isHtmxRequest(htmxReq), true);
    assert.equal(isHtmxRequest(plainReq), false);
  });
});

await describe('readAdminRequestBody', async () => {
  await it('reads FormData and normalizes requiresApproval checkbox when HX-Request is true', async () => {
    const form = new FormData();
    form.set('email', 'teacher@example.com');
    form.set('role', 'teacher');
    form.set('requiresApproval', 'on');

    const req = new Request('https://example.com/api/admin/invites', {
      method: 'POST',
      headers: { 'HX-Request': 'true' },
      body: form,
    });

    const body = await readAdminRequestBody(req);
    assert.deepEqual(body, {
      email: 'teacher@example.com',
      role: 'teacher',
      requiresApproval: true,
    });
  });

  await it('coerces requiresApproval="false" to boolean false in FormData', async () => {
    const form = new FormData();
    form.set('email', 'teacher@example.com');
    form.set('requiresApproval', 'false');

    const req = new Request('https://example.com/api/admin/invites', {
      method: 'POST',
      headers: { 'HX-Request': 'true' },
      body: form,
    });

    const body = await readAdminRequestBody(req);
    assert.deepEqual(body, {
      email: 'teacher@example.com',
      requiresApproval: false,
    });
  });

  await it('reads JSON object when HX-Request is absent', async () => {
    const req = new Request('https://example.com/api/admin/invites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'a@b.com', requiresApproval: false }),
    });

    const body = await readAdminRequestBody(req);
    assert.deepEqual(body, { email: 'a@b.com', requiresApproval: false });
  });

  await it('returns null for malformed JSON or malformed FormData', async () => {
    const badJson = new Request('https://example.com/api/admin/invites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{bad',
    });
    const badForm = new Request('https://example.com/api/admin/invites', {
      method: 'POST',
      headers: { 'HX-Request': 'true', 'Content-Type': 'application/json' },
      body: '{}',
    });

    assert.equal(await readAdminRequestBody(badJson), null);
    assert.equal(await readAdminRequestBody(badForm), null);
  });
});

await describe('admin toast OOB rendering', async () => {
  await it('returns hidden class when toast is null and tone classes otherwise', () => {
    assert.match(getAdminToastClass(null), /\bhidden\b/);
    assert.match(getAdminToastClass({ text: 'OK' }), /\bbg-brand-lime-50\b/);
    assert.match(getAdminToastClass({ text: 'Err', isError: true }), /\bbg-red-50\b/);
  });

  await it('escapes HTML entities in OOB toast HTML and includes hx-swap-oob="true"', () => {
    const html = renderAdminToastOobHtml({ text: '<script>"bad" & \'xss\'</script>', isError: true });
    assert.match(html, /id="admin-toast"/);
    assert.match(html, /hx-swap-oob="true"/);
    assert.match(html, /role="status"/);
    assert.match(html, /aria-live="polite"/);
    assert.ok(html.includes('&lt;script&gt;&quot;bad&quot; &amp; &#39;xss&#39;&lt;/script&gt;'));
    assert.ok(!html.includes('<script>'));
  });

  await it('sets real HTTP status, HTML content-type, and HX-Reswap: none on OOB response', async () => {
    const res = adminOobToastResponse({ text: 'Không hợp lệ', isError: true }, 409);
    assert.equal(res.status, 409);
    assert.equal(res.headers.get('Content-Type'), 'text/html; charset=utf-8');
    assert.equal(res.headers.get('HX-Reswap'), 'none');
    const text = await res.text();
    assert.match(text, /Không hợp lệ/);
  });

  await it('respondAdminError returns OOB HTML for htmx and JSON for non-htmx callers', async () => {
    const htmxReq = new Request('https://example.com/api/admin/invites', {
      headers: { 'HX-Request': 'true' },
    });
    const jsonReq = new Request('https://example.com/api/admin/invites');

    const htmxRes = respondAdminError(htmxReq, 403, 'Không có quyền', 'FORBIDDEN');
    assert.equal(htmxRes.status, 403);
    assert.equal(htmxRes.headers.get('Content-Type'), 'text/html; charset=utf-8');
    assert.equal(htmxRes.headers.get('HX-Reswap'), 'none');
    assert.match(await htmxRes.text(), /Không có quyền/);

    const jsonRes = respondAdminError(jsonReq, 403, 'Không có quyền', 'FORBIDDEN');
    assert.equal(jsonRes.status, 403);
    assert.equal(jsonRes.headers.get('Content-Type'), 'application/json; charset=utf-8');
    assert.deepEqual(await jsonRes.json(), { error: 'Không có quyền', code: 'FORBIDDEN' });
  });
});
