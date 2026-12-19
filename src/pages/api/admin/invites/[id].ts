import type { APIRoute } from 'astro';
import { renderAdminPanelResponse } from '@/components/admin/admin-render';
import { requireAdmin } from '@/features/auth';
import { revokeStaffInvite } from '@/features/invites';
import { respondAdminError, respondAdminFailure } from '@/features/users';
import { isHtmxRequest, jsonResponse } from '@/pkg/http';

export const prerender = false;

export const DELETE: APIRoute = async ({ params, request }) => {
  const gate = await requireAdmin(request);
  if (!gate.ok) {
    return respondAdminFailure(request, gate);
  }

  const inviteId = params.id?.trim();
  if (!inviteId) {
    return respondAdminError(request, 400, 'Thiếu mã lời mời.');
  }

  try {
    const result = await revokeStaffInvite(gate.data.db, inviteId);
    if (!result.ok) {
      return respondAdminFailure(request, result);
    }

    if (isHtmxRequest(request)) {
      return await renderAdminPanelResponse({
        request,
        status: 200,
        toast: { text: 'Đã thu hồi lời mời.' },
      });
    }

    return jsonResponse({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể thu hồi lời mời.';
    return respondAdminError(request, 500, message);
  }
};
