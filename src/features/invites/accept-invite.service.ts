import { getDb } from '@/pkg/db';
import { resolveD1Binding } from '@/pkg/env';
import { fail, ok, type ApiResponse } from '@/pkg/http';
import { copySetCookies, createAuth } from '@/features/auth';
import { getUserIdByEmail } from '@/features/users';
import { DEFAULT_STAFF_ROLE, isStaffRole } from './invites.constants';
import { findInviteByToken } from './invites.repo';

export interface AcceptInviteData {
  body: Record<string, unknown>;
  headers?: Headers;
}

export type AcceptInviteResult = ApiResponse<AcceptInviteData, 400 | 404 | 409 | 410 | 500 | 503>;

export async function acceptStaffInvite(params: {
  request: Request;
  body: Record<string, unknown>;
}): Promise<AcceptInviteResult> {
  const { request, body } = params;

  const d1 = resolveD1Binding();
  if (!d1) {
    return fail(503, 'Cơ sở dữ liệu Cloudflare D1 chưa được cấu hình.');
  }

  const token = typeof body.token === 'string' ? body.token.trim() : '';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!token) {
    return fail(400, 'Thiếu mã lời mời.');
  }
  if (password.length < 8 || password.length > 128) {
    return fail(400, 'Mật khẩu phải có từ 8 đến 128 ký tự.');
  }

  try {
    const db = getDb(d1);
    const invite = await findInviteByToken(db, token);

    if (!invite) {
      return fail(404, 'Liên kết mời không tồn tại.');
    }
    if (invite.status === 'revoked') {
      return fail(410, 'Lời mời này đã bị Quản trị viên thu hồi.');
    }
    if (invite.status === 'accepted') {
      return fail(409, 'Lời mời này đã được sử dụng. Vui lòng đăng nhập tại cổng Giảng viên.');
    }
    if (invite.isExpired) {
      return fail(410, 'Liên kết mời đã hết hạn. Vui lòng nhờ Quản trị viên tạo lời mời mới.');
    }

    const existingUser = await getUserIdByEmail(db, invite.email);
    if (existingUser) {
      return fail(
        409,
        'Email này đã có tài khoản trên hệ thống. Vui lòng đăng nhập bằng Google hoặc mật khẩu đã thiết lập.',
      );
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
      return ok({
        body: {
          ok: true,
          status: 'pending_approval',
          message: 'Tài khoản đã được tạo! Vui lòng chờ Quản trị viên phê duyệt trước khi đăng nhập.',
        },
      });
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
    copySetCookies(signInRes.headers, responseHeaders);

    return ok({
      headers: responseHeaders,
      body: {
        ok: true,
        status: 'approved',
        message: 'Kích hoạt tài khoản thành công! Đang chuyển hướng...',
      },
    });
  } catch (err) {
    console.error('Invite accept error:', err);
    const message = err instanceof Error ? err.message : 'Không thể kích hoạt tài khoản.';
    return fail(500, message);
  }
}
