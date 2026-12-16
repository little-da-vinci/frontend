import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { schema } from '../../../../db';
import { jsonResponse, requireAdmin } from '../../../../lib/admin-guard';
import { isStaffRole } from '../../../../lib/invites';

export const prerender = false;

export const PATCH: APIRoute = async ({ params, request }) => {
  const gate = await requireAdmin(request);
  if (!gate.ok) {
    return jsonResponse({ error: gate.message, code: gate.code }, gate.status);
  }

  const userId = params.id?.trim();
  if (!userId) {
    return jsonResponse({ error: 'Thiếu mã người dùng.' }, 400);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Dữ liệu gửi lên không hợp lệ.' }, 400);
  }

  const action = typeof body.action === 'string' ? body.action : '';
  const { db, auth, session } = gate.ctx;

  const targetRows = await db
    .select()
    .from(schema.user)
    .where(eq(schema.user.id, userId))
    .limit(1);

  const target = targetRows[0];
  if (!target) {
    return jsonResponse({ error: 'Không tìm thấy tài khoản.' }, 404);
  }

  const isSelf = session.user.id === userId;

  if (action === 'approve') {
    await db
      .update(schema.user)
      .set({
        approvalStatus: 'approved',
        banned: false,
        banReason: null,
        banExpires: null,
        updatedAt: new Date(),
      })
      .where(eq(schema.user.id, userId));
    return jsonResponse({ ok: true, message: 'Đã phê duyệt tài khoản.' });
  }

  if (action === 'reject' || action === 'set_pending') {
    if (isSelf) {
      return jsonResponse({ error: 'Bạn không thể tự hủy phê duyệt tài khoản của chính mình.' }, 400);
    }
    const nextStatus = action === 'reject' ? 'rejected' : 'pending';
    await db
      .update(schema.user)
      .set({ approvalStatus: nextStatus, updatedAt: new Date() })
      .where(eq(schema.user.id, userId));
    await db.delete(schema.session).where(eq(schema.session.userId, userId));
    return jsonResponse({
      ok: true,
      message: action === 'reject' ? 'Đã từ chối tài khoản.' : 'Đã chuyển về trạng thái chờ duyệt.',
    });
  }

  if (action === 'set_role') {
    if (!isStaffRole(body.role)) {
      return jsonResponse({ error: 'Vai trò không hợp lệ.' }, 400);
    }
    if (isSelf && body.role !== 'admin') {
      return jsonResponse({ error: 'Bạn không thể tự hạ quyền Quản trị viên của chính mình.' }, 400);
    }
    await auth.api.setRole({
      headers: request.headers,
      body: { userId, role: body.role },
    });
    return jsonResponse({ ok: true, message: 'Đã cập nhật vai trò.' });
  }

  if (action === 'ban') {
    if (isSelf) {
      return jsonResponse({ error: 'Bạn không thể tự khóa tài khoản của chính mình.' }, 400);
    }
    const banReason =
      typeof body.banReason === 'string' && body.banReason.trim()
        ? body.banReason.trim()
        : 'Tài khoản đã bị tạm khóa bởi Quản trị viên.';
    await auth.api.banUser({
      headers: request.headers,
      body: { userId, banReason },
    });
    return jsonResponse({ ok: true, message: 'Đã khóa tài khoản.' });
  }

  if (action === 'unban') {
    await auth.api.unbanUser({
      headers: request.headers,
      body: { userId },
    });
    return jsonResponse({ ok: true, message: 'Đã mở khóa tài khoản.' });
  }

  return jsonResponse({ error: 'Hành động không được hỗ trợ.' }, 400);
};

export const DELETE: APIRoute = async ({ params, request }) => {
  const gate = await requireAdmin(request);
  if (!gate.ok) {
    return jsonResponse({ error: gate.message, code: gate.code }, gate.status);
  }

  const userId = params.id?.trim();
  if (!userId) {
    return jsonResponse({ error: 'Thiếu mã người dùng.' }, 400);
  }

  if (gate.ctx.session.user.id === userId) {
    return jsonResponse({ error: 'Bạn không thể tự xóa tài khoản của chính mình.' }, 400);
  }

  await gate.ctx.auth.api.removeUser({
    headers: request.headers,
    body: { userId },
  });

  return jsonResponse({ ok: true });
};
