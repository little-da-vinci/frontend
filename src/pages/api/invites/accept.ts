import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { getDb, schema } from '../../../db';
import { jsonResponse } from '../../../lib/admin-guard';
import { createAuth } from '../../../lib/auth';
import { resolveEnvVar } from '../../../lib/env';
import { findInviteByToken, isStaffRole } from '../../../lib/invites';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const dbUrl = resolveEnvVar('DATABASE_URL');
  if (!dbUrl) {
    return jsonResponse({ error: 'Cơ sở dữ liệu chưa được cấu hình.' }, 503);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Dữ liệu gửi lên không hợp lệ.' }, 400);
  }

  const token = typeof body.token === 'string' ? body.token.trim() : '';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!token) {
    return jsonResponse({ error: 'Thiếu mã lời mời.' }, 400);
  }
  if (password.length < 8 || password.length > 128) {
    return jsonResponse({ error: 'Mật khẩu phải có từ 8 đến 128 ký tự.' }, 400);
  }

  try {
    const db = getDb(dbUrl);
    const invite = await findInviteByToken(db, token);

    if (!invite) {
      return jsonResponse({ error: 'Liên kết mời không tồn tại.' }, 404);
    }
    if (invite.status === 'revoked') {
      return jsonResponse({ error: 'Lời mời này đã bị Quản trị viên thu hồi.' }, 410);
    }
    if (invite.status === 'accepted') {
      return jsonResponse(
        { error: 'Lời mời này đã được sử dụng. Vui lòng đăng nhập tại cổng Giảng viên.' },
        409
      );
    }
    if (invite.isExpired) {
      return jsonResponse(
        { error: 'Liên kết mời đã hết hạn. Vui lòng nhờ Quản trị viên tạo lời mời mới.' },
        410
      );
    }

    const existingUsers = await db
      .select({ id: schema.user.id })
      .from(schema.user)
      .where(eq(schema.user.email, invite.email))
      .limit(1);

    if (existingUsers[0]) {
      return jsonResponse(
        {
          error:
            'Email này đã có tài khoản trên hệ thống. Vui lòng đăng nhập bằng Google hoặc mật khẩu đã thiết lập.',
        },
        409
      );
    }

    const displayName = name || invite.name || invite.email.split('@')[0] || 'Giảng viên';
    const role = isStaffRole(invite.role) ? invite.role : 'teacher';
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
      return jsonResponse({
        ok: true,
        status: 'pending_approval',
        message:
          'Tài khoản đã được tạo! Vui lòng chờ Quản trị viên phê duyệt trước khi đăng nhập.',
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
    const setCookies =
      typeof signInRes.headers.getSetCookie === 'function'
        ? signInRes.headers.getSetCookie()
        : [];
    for (const cookie of setCookies) {
      responseHeaders.append('Set-Cookie', cookie);
    }
    if (setCookies.length === 0) {
      const singleCookie = signInRes.headers.get('set-cookie');
      if (singleCookie) responseHeaders.set('Set-Cookie', singleCookie);
    }

    return jsonResponse(
      {
        ok: true,
        status: 'approved',
        message: 'Kích hoạt tài khoản thành công! Đang chuyển hướng...',
      },
      200,
      responseHeaders
    );
  } catch (err) {
    console.error('Invite accept error:', err);
    const message = err instanceof Error ? err.message : 'Không thể kích hoạt tài khoản.';
    return jsonResponse({ error: message }, 500);
  }
};
