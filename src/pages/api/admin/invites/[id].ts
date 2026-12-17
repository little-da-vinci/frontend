import type { APIRoute } from 'astro';
import { requireAdmin } from '@/features/auth';
import { revokeStaffInvite } from '@/features/invites';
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

  const result = await revokeStaffInvite(gate.ctx.db, inviteId);
  if (!result.ok) {
    return jsonResponse({ error: result.error }, result.status);
  }

  return jsonResponse({ ok: true });
};
