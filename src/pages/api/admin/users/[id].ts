import type { APIRoute } from 'astro';
import { renderAdminPanelResponse, renderSetRoleErrorResponse } from '@/components/admin/admin-render';
import { requireAdmin, type AdminContext } from '@/features/auth';
import {
  adminOobToastResponse,
  getAdminUserById,
  readAdminRequestBody,
  removeAdminUser,
  respondAdminError,
  updateAdminUser,
} from '@/features/users';
import { isHtmxRequest, jsonResponse } from '@/pkg/http';

export const prerender = false;

async function respondWithRowRevert(params: {
  request: Request;
  db: AdminContext['db'];
  userId: string;
  actorUserId: string;
  status: number;
  errorText: string;
  skipLookup?: boolean;
}): Promise<Response> {
  const { request, db, userId, actorUserId, status, errorText, skipLookup = false } = params;
  const targetUser = skipLookup ? null : await getAdminUserById(db, userId).catch(() => null);
  return renderSetRoleErrorResponse({
    request,
    status,
    errorText,
    user: targetUser,
    actorUserId,
  });
}

export const PATCH: APIRoute = async ({ params, request }) => {
  const gate = await requireAdmin(request);
  if (!gate.ok) {
    return respondAdminError(request, gate.status, gate.message, gate.code);
  }

  const userId = params.id?.trim();
  if (!userId) {
    return respondAdminError(request, 400, 'Thiếu mã người dùng.');
  }

  const htmxRequest = isHtmxRequest(request);
  const body = await readAdminRequestBody(request);
  if (!body) {
    if (htmxRequest) {
      return respondWithRowRevert({
        request,
        db: gate.ctx.db,
        userId,
        actorUserId: gate.ctx.session.user.id,
        status: 400,
        errorText: 'Dữ liệu gửi lên không hợp lệ.',
      });
    }
    return respondAdminError(request, 400, 'Dữ liệu gửi lên không hợp lệ.');
  }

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
        return await respondWithRowRevert({
          request,
          db: gate.ctx.db,
          userId,
          actorUserId: gate.ctx.session.user.id,
          status: result.status,
          errorText: result.error,
          skipLookup: result.status === 404,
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
      return respondWithRowRevert({
        request,
        db: gate.ctx.db,
        userId,
        actorUserId: gate.ctx.session.user.id,
        status: 500,
        errorText: message,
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
