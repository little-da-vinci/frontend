import type { APIRoute } from 'astro';
import { renderAdminPanelResponse } from '@/components/admin/admin-render';
import { requireAdmin } from '@/features/auth';
import { createStaffInvite, listAllInvites } from '@/features/invites';
import { readAdminRequestBody, respondAdminError, respondAdminFailure } from '@/features/users';
import { isHtmxRequest, jsonErrorResponse, jsonResponse } from '@/pkg/http';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const gate = await requireAdmin(request);
  if (!gate.ok) {
    return jsonErrorResponse(gate);
  }

  const invites = await listAllInvites(gate.data.db);
  return jsonResponse({ invites });
};

export const POST: APIRoute = async ({ request }) => {
  const gate = await requireAdmin(request);
  if (!gate.ok) {
    return respondAdminFailure(request, gate);
  }

  const body = await readAdminRequestBody(request);
  if (!body) {
    return respondAdminError(request, 400, 'Dữ liệu gửi lên không hợp lệ.');
  }

  try {
    const result = await createStaffInvite({
      db: gate.data.db,
      invitedBy: gate.data.session.user.id,
      origin: new URL(request.url).origin,
      body,
    });

    if (!result.ok) {
      return respondAdminFailure(request, result);
    }

    if (isHtmxRequest(request)) {
      return await renderAdminPanelResponse({
        request,
        status: 201,
        toast: { text: `Đã tạo lời mời cho ${result.data.invite.email}.` },
        generatedInviteUrl: result.data.inviteUrl,
      });
    }

    return jsonResponse({ invite: result.data.invite, inviteUrl: result.data.inviteUrl }, 201);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể tạo lời mời.';
    return respondAdminError(request, 500, message);
  }
};
