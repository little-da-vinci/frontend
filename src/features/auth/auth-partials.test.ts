import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildCookieHeaderWithSetCookies,
  copySetCookies,
  parseInviteAcceptFormData,
  parseSignInResponsePayload,
  renderAuthMessage,
  renderInvitePendingCard,
} from './auth-partials.ts';

void describe('renderAuthMessage', () => {
  void it('renders escaped error message inside #auth-message', () => {
    const html = renderAuthMessage('<script>alert("x")</script>', 'error');
    assert.match(
      html,
      /^<div id="auth-message" role="status" aria-live="polite" class="[^"]*bg-red-50[^"]*">/,
    );
    assert.ok(html.includes('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'));
    assert.ok(!html.includes('<script>'));
  });
});

void describe('renderInvitePendingCard', () => {
  void it('renders #auth-form-container with escaped approval notice and /login link', () => {
    const html = renderInvitePendingCard('Chờ duyệt <b>tài khoản</b>');
    assert.match(html, /^<div\s+id="auth-form-container"/);
    assert.ok(html.includes('Chờ duyệt &lt;b&gt;tài khoản&lt;/b&gt;'));
    assert.ok(html.includes('href="/login"'));
  });
});

void describe('copySetCookies', () => {
  void it('forwards multiple Set-Cookie headers without clobbering', () => {
    const from = new Headers();
    from.append('Set-Cookie', 'a=1; Path=/; HttpOnly');
    from.append('Set-Cookie', 'b=2; Path=/; HttpOnly');
    const to = new Headers();
    copySetCookies(from, to);
    assert.deepEqual(to.getSetCookie(), ['a=1; Path=/; HttpOnly', 'b=2; Path=/; HttpOnly']);
  });
});

void describe('buildCookieHeaderWithSetCookies', () => {
  void it('merges existing Cookie header with newly minted Set-Cookie values', () => {
    const from = new Headers();
    from.append('Set-Cookie', 'better-auth.session_token=new_tok; Path=/; HttpOnly; SameSite=Lax');
    from.append('Set-Cookie', 'extra=abc; Path=/');

    const merged = buildCookieHeaderWithSetCookies('theme=dark; better-auth.session_token=old_tok', from);
    assert.equal(merged, 'theme=dark; better-auth.session_token=new_tok; extra=abc');
  });

  void it('builds Cookie header from Set-Cookie alone when existing Cookie is null', () => {
    const from = new Headers();
    from.append('Set-Cookie', 'session=xyz; Path=/; HttpOnly');

    assert.equal(buildCookieHeaderWithSetCookies(null, from), 'session=xyz');
  });
});

void describe('parseInviteAcceptFormData', () => {
  void it('rejects mismatched confirmPassword', () => {
    const fd = new FormData();
    fd.set('token', ' tok ');
    fd.set('name', ' Minh ');
    fd.set('password', 'secret123');
    fd.set('confirmPassword', 'different');
    assert.deepEqual(parseInviteAcceptFormData(fd), {
      ok: false,
      error: 'Mật khẩu xác nhận không khớp.',
    });
  });

  void it('returns trimmed token and name when passwords match', () => {
    const fd = new FormData();
    fd.set('token', ' tok ');
    fd.set('name', ' Minh ');
    fd.set('password', 'secret123');
    fd.set('confirmPassword', 'secret123');
    assert.deepEqual(parseInviteAcceptFormData(fd), {
      ok: true,
      body: { token: 'tok', name: 'Minh', password: 'secret123' },
    });
  });
});

void describe('parseSignInResponsePayload', () => {
  void it('extracts signed-in user fields safely', () => {
    const parsed = parseSignInResponsePayload({
      user: {
        id: 'u-123',
        email: 'teacher@example.com',
        name: 'Cô Lan',
        role: 'teacher',
        approvalStatus: 'approved',
      },
    });
    assert.deepEqual(parsed.user, {
      id: 'u-123',
      email: 'teacher@example.com',
      name: 'Cô Lan',
      image: null,
      role: 'teacher',
      approvalStatus: 'approved',
    });
  });

  void it('returns null user and error message on failure payload', () => {
    const parsed = parseSignInResponsePayload({ message: 'Invalid credentials' });
    assert.equal(parsed.user, null);
    assert.equal(parsed.message, 'Invalid credentials');
  });
});
