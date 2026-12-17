import type { APIRoute } from 'astro';
import { requireAdmin } from '@/features/auth';
import { createStaffInvite, listAllInvites } from '@/features/invites';
import { jsonResponse } from '@/pkg/http';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const gate = await requireAdmin(request);
  if (!gate.ok) {
    return jsonResponse({ error: gate.message, code: gate.code }, gate.status);
  }

  const invites = await listAllInvites(gate.ctx.db);
  return jsonResponse({ invites });
};

export const POST: APIRoute = async ({ request }) => {
  const gate = await requireAdmin(request);
  if (!gate.ok) {
    return jsonResponse({ error: gate.message, code: gate.code }, gate.status);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Dữ liệu gửi lên không hợp lệ.' }, 400);
  }

  const result = await createStaffInvite({
    db: gate.ctx.db,
    invitedBy: gate.ctx.session.user.id,
    origin: new URL(request.url).origin,
    body,
  });

  if (!result.ok) {
    return jsonResponse({ error: result.error }, result.status);
  }

  return jsonResponse({ invite: result.invite, inviteUrl: result.inviteUrl }, 201);
};
