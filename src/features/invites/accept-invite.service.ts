import { getDb } from '@/pkg/db';
import { resolveD1Binding } from '@/pkg/env';
import { createAuth } from '@/features/auth';
import { getUserIdByEmail } from '@/features/users';
import { DEFAULT_STAFF_ROLE, isStaffRole } from './invites.constants';
import { findInviteByToken } from './invites.repo';

export type AcceptInviteResult =
  | { ok: true; status: 200; body: Record<string, unknown>; headers?: Headers }
  | { ok: false; status: 400 | 404 | 409 | 410 | 500 | 503; error: string };

export async function acceptStaffInvite(params: {
  request: Request;
  body: Record<string, unknown>;
}): Promise<AcceptInviteResult> {
  const { request, body } = params;

  const d1 = resolveD1Binding();
  if (!d1) {
    return { ok: false, status: 503, error: 'Cơ sở dữ liệu Cloudflare D1 chưa được cấu hình.' };
  }

  const token = typeof body.token === 'string' ? body.token.trim() : '';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!token) {
    return { ok: false, status: 400, error: 'Thiếu mã lời mời.' };
  }
  if (password.length < 8 || password.length > 128) {
    return { ok: false, status: 400, error: 'Mật khẩu phải có từ 8 đến 128 ký tự.' };
  }

  try {
    const db = getDb(d1);
    const invite = await findInviteByToken(db, token);

    if (!invite) {
      return { ok: false, status: 404, error: 'Liên kết mời không tồn tại.' };
    }
    if (invite.status === 'revoked') {
      return { ok: false, status: 410, error: 'Lời mời này đã bị Quản trị viên thu hồi.' };
    }
    if (invite.status === 'accepted') {
      return {
        ok: false,
        status: 409,
        error: 'Lời mời này đã được sử dụng. Vui lòng đăng nhập tại cổng Giảng viên.',
      };
    }
    if (invite.isExpired) {
      return {
        ok: false,
        status: 410,
        error: 'Liên kết mời đã hết hạn. Vui lòng nhờ Quản trị viên tạo lời mời mới.',
      };
    }

    const existingUser = await getUserIdByEmail(db, invite.email);
    if (existingUser) {
      return {
        ok: false,
        status: 409,
        error:
          'Email này đã có tài khoản trên hệ thống. Vui lòng đăng nhập bằng Google hoặc mật khẩu đã thiết lập.',
      };
    }

    const displayName = name || invite.name || invite.email.split('@')[0] || 'Giảng viên';
    const role = isStaffRole(invite.role) ? invite.role : DEFAULT_STAFF_ROLE;
    const approvalStatus = invite.requiresApproval ? 'pending' : 'approved';

    const auth = createAuth(undefined, request);
    await auth.api.createUser({
      body: {
        email: invite.email,
        password,
        name: displayName,
        role,
        data: {
          approvalStatus,
          emailVerified: true,
        },
      },
    });

    if (invite.requiresApproval) {
      return {
        ok: true,
        status: 200,
        body: {
          ok: true,
          status: 'pending_approval',
          message: 'Tài khoản đã được tạo! Vui lòng chờ Quản trị viên phê duyệt trước khi đăng nhập.',
        },
      };
    }

    const signInRes = await auth.api.signInEmail({
      body: {
        email: invite.email,
        password,
      },
      headers: request.headers,
      asResponse: true,
    });

    const responseHeaders = new Headers();
    const setCookies =
      typeof signInRes.headers.getSetCookie === 'function' ? signInRes.headers.getSetCookie() : [];
    for (const cookie of setCookies) {
      responseHeaders.append('Set-Cookie', cookie);
    }
    if (setCookies.length === 0) {
      const singleCookie = signInRes.headers.get('set-cookie');
      if (singleCookie) responseHeaders.set('Set-Cookie', singleCookie);
    }

    return {
      ok: true,
      status: 200,
      headers: responseHeaders,
      body: {
        ok: true,
        status: 'approved',
        message: 'Kích hoạt tài khoản thành công! Đang chuyển hướng...',
      },
    };
  } catch (err) {
    console.error('Invite accept error:', err);
    const message = err instanceof Error ? err.message : 'Không thể kích hoạt tài khoản.';
    return { ok: false, status: 500, error: message };
  }
}
