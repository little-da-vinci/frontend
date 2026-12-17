import type { APIRoute } from 'astro';
import { renderAdminPanelResponse, renderSetRoleErrorResponse } from '@/components/admin/admin-render';
import { requireAdmin } from '@/features/auth';
import {
  adminOobToastResponse,
  getAdminUserById,
  isHtmxRequest,
  readAdminRequestBody,
  removeAdminUser,
  respondAdminError,
  updateAdminUser,
} from '@/features/users';
import { jsonResponse } from '@/pkg/http';

export const prerender = false;

export const PATCH: APIRoute = async ({ params, request }) => {
  const gate = await requireAdmin(request);
  if (!gate.ok) {
    return respondAdminError(request, gate.status, gate.message, gate.code);
  }

  const userId = params.id?.trim();
  if (!userId) {
    return respondAdminError(request, 400, 'Thiếu mã người dùng.');
  }

  const body = await readAdminRequestBody(request);
  if (!body) {
    return respondAdminError(request, 400, 'Dữ liệu gửi lên không hợp lệ.');
  }

  const htmxRequest = isHtmxRequest(request);
  const isSetRole = body.action === 'set_role';

  try {
    const result = await updateAdminUser({
      db: gate.ctx.db,
      auth: gate.ctx.auth,
      headers: request.headers,
      actorUserId: gate.ctx.session.user.id,
      targetUserId: userId,
      body,
    });

    if (!result.ok) {
      if (htmxRequest && isSetRole) {
        const targetUser = result.status === 404 ? null : await getAdminUserById(gate.ctx.db, userId);
        return await renderSetRoleErrorResponse({
          request,
          status: result.status,
          errorText: result.error,
          user: targetUser,
          actorUserId: gate.ctx.session.user.id,
        });
      }
      return respondAdminError(request, result.status, result.error);
    }

    if (htmxRequest) {
      if (isSetRole) {
        return adminOobToastResponse({ text: result.message || 'Đã cập nhật vai trò nhân sự.' }, 200);
      }
      return await renderAdminPanelResponse({
        request,
        status: 200,
        toast: result.message ? { text: result.message } : null,
      });
    }

    return jsonResponse({ ok: true, message: result.message });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể cập nhật tài khoản.';
    if (htmxRequest && isSetRole) {
      const targetUser = await getAdminUserById(gate.ctx.db, userId).catch(() => null);
      return renderSetRoleErrorResponse({
        request,
        status: 500,
        errorText: message,
        user: targetUser,
        actorUserId: gate.ctx.session.user.id,
      });
    }
    return respondAdminError(request, 500, message);
  }
};

export const DELETE: APIRoute = async ({ params, request }) => {
  const gate = await requireAdmin(request);
  if (!gate.ok) {
    return respondAdminError(request, gate.status, gate.message, gate.code);
  }

  const userId = params.id?.trim();
  if (!userId) {
    return respondAdminError(request, 400, 'Thiếu mã người dùng.');
  }

  try {
    const result = await removeAdminUser({
      auth: gate.ctx.auth,
      headers: request.headers,
      actorUserId: gate.ctx.session.user.id,
      targetUserId: userId,
    });

    if (!result.ok) {
      return respondAdminError(request, result.status, result.error);
    }

    if (isHtmxRequest(request)) {
      return await renderAdminPanelResponse({
        request,
        status: 200,
        toast: { text: 'Đã xóa tài khoản nhân sự.' },
      });
    }

    return jsonResponse({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể xóa tài khoản.';
    return respondAdminError(request, 500, message);
  }
};
