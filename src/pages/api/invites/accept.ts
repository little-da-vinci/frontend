import type { APIRoute } from 'astro';
import { parseInviteAcceptFormData, renderAuthMessage, renderInvitePendingCard } from '@/features/auth';
import { acceptStaffInvite } from '@/features/invites';
import { htmlResponse, isHtmxRequest, jsonErrorResponse, jsonResponse, readJsonObject } from '@/pkg/http';

export const prerender = false;

async function handleHtmxAccept(request: Request): Promise<Response> {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return htmlResponse(renderAuthMessage('Dữ liệu gửi lên không hợp lệ.', 'error'), 400);
  }

  const parsed = parseInviteAcceptFormData(formData);
  if (!parsed.ok) {
    return htmlResponse(renderAuthMessage(parsed.error, 'error'), 400);
  }

  const result = await acceptStaffInvite({ request, body: parsed.body });
  if (!result.ok) {
    return htmlResponse(renderAuthMessage(result.error, 'error'), result.status);
  }

  const { body, headers: extraHeaders } = result.data;
  if (body.status === 'pending_approval') {
    const message =
      typeof body.message === 'string'
        ? body.message
        : 'Tài khoản đã được tạo! Vui lòng chờ Quản trị viên phê duyệt trước khi đăng nhập.';
    const headers = new Headers(extraHeaders);
    headers.set('HX-Retarget', '#auth-form-container');
    headers.set('HX-Reswap', 'outerHTML');
    return htmlResponse(renderInvitePendingCard(message), 200, headers);
  }

  const headers = new Headers(extraHeaders);
  headers.set('HX-Redirect', '/login');
  return htmlResponse('', 200, headers);
}

export const POST: APIRoute = async ({ request }) => {
  if (isHtmxRequest(request)) {
    return handleHtmxAccept(request);
  }

  const body = await readJsonObject(request);
  if (!body) {
    return jsonResponse({ error: 'Dữ liệu gửi lên không hợp lệ.' }, 400);
  }

  if (typeof body.confirmPassword === 'string' && body.password !== body.confirmPassword) {
    return jsonResponse({ error: 'Mật khẩu xác nhận không khớp.' }, 400);
  }

  const result = await acceptStaffInvite({ request, body });
  if (!result.ok) {
    return jsonErrorResponse(result);
  }

  return jsonResponse(result.data.body, 200, result.data.headers);
};
