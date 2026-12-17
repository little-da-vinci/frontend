import type { APIRoute } from 'astro';
import { eq } from 'drizzle-orm';
import { schema } from '@/pkg/db';
import { requireAdmin } from '@/features/auth';
import { jsonResponse } from '@/pkg/http';

export const prerender = false;

export const DELETE: APIRoute = async ({ params, request }) => {
  const gate = await requireAdmin(request);
  if (!gate.ok) {
    return jsonResponse({ error: gate.message, code: gate.code }, gate.status);
  }

  const inviteId = params.id?.trim();
  if (!inviteId) {
    return jsonResponse({ error: 'Thiếu mã lời mời.' }, 400);
  }

  const existing = await gate.ctx.db
    .select()
    .from(schema.staffInvitation)
    .where(eq(schema.staffInvitation.id, inviteId))
    .limit(1);

  if (!existing[0]) {
    return jsonResponse({ error: 'Không tìm thấy lời mời.' }, 404);
  }

  if (existing[0].status === 'accepted') {
    return jsonResponse({ error: 'Không thể thu hồi lời mời đã được kích hoạt.' }, 409);
  }

  await gate.ctx.db
    .update(schema.staffInvitation)
    .set({ status: 'revoked', updatedAt: new Date() })
    .where(eq(schema.staffInvitation.id, inviteId));

  return jsonResponse({ ok: true });
};
