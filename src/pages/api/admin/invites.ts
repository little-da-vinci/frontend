import type { APIRoute } from 'astro';
import { renderAdminPanelResponse } from '@/components/admin/admin-render';
import { requireAdmin } from '@/features/auth';
import { createStaffInvite, listAllInvites } from '@/features/invites';
import { isHtmxRequest, readAdminRequestBody, respondAdminError } from '@/features/users';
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
    return respondAdminError(request, gate.status, gate.message, gate.code);
  }

  const body = await readAdminRequestBody(request);
  if (!body) {
    return respondAdminError(request, 400, 'Dữ liệu gửi lên không hợp lệ.');
  }

  try {
    const result = await createStaffInvite({
      db: gate.ctx.db,
      invitedBy: gate.ctx.session.user.id,
      origin: new URL(request.url).origin,
      body,
    });

    if (!result.ok) {
      return respondAdminError(request, result.status, result.error);
    }

    if (isHtmxRequest(request)) {
      return await renderAdminPanelResponse({
        request,
        status: 201,
        toast: { text: `Đã tạo lời mời cho ${result.invite.email}.` },
        generatedInviteUrl: result.inviteUrl,
      });
    }

    return jsonResponse({ invite: result.invite, inviteUrl: result.inviteUrl }, 201);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể tạo lời mời.';
    return respondAdminError(request, 500, message);
  }
};
