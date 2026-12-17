import type { APIRoute } from 'astro';
import { requireAdmin } from '@/features/auth';
import { removeAdminUser, updateAdminUser } from '@/features/users';
import { jsonResponse } from '@/pkg/http';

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

  const result = await updateAdminUser({
    db: gate.ctx.db,
    auth: gate.ctx.auth,
    headers: request.headers,
    actorUserId: gate.ctx.session.user.id,
    targetUserId: userId,
    body,
  });

  if (!result.ok) {
    return jsonResponse({ error: result.error }, result.status);
  }

  return jsonResponse({ ok: true, message: result.message });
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

  const result = await removeAdminUser({
    auth: gate.ctx.auth,
    headers: request.headers,
    actorUserId: gate.ctx.session.user.id,
    targetUserId: userId,
  });

  if (!result.ok) {
    return jsonResponse({ error: result.error }, result.status);
  }

  return jsonResponse({ ok: true });
};
