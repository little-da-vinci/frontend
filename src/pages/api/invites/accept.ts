import type { APIRoute } from 'astro';
import { parseInviteAcceptFormData, renderAuthMessage, renderInvitePendingCard } from '@/features/auth';
import { acceptStaffInvite } from '@/features/invites';
import { jsonResponse, readJsonObject } from '@/pkg/http';

export const prerender = false;

function htmlResponse(html: string, status = 200, extraHeaders?: Headers): Response {
  const headers = new Headers(extraHeaders);
  headers.set('Content-Type', 'text/html; charset=utf-8');
  return new Response(html, { status, headers });
}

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

  if (result.body.status === 'pending_approval') {
    const message =
      typeof result.body.message === 'string'
        ? result.body.message
        : 'Tài khoản đã được tạo! Vui lòng chờ Quản trị viên phê duyệt trước khi đăng nhập.';
    const headers = new Headers(result.headers);
    headers.set('HX-Retarget', '#auth-form-container');
    headers.set('HX-Reswap', 'outerHTML');
    return htmlResponse(renderInvitePendingCard(message), result.status, headers);
  }

  const headers = new Headers(result.headers);
  headers.set('HX-Redirect', '/login');
  return htmlResponse('', result.status, headers);
}

export const POST: APIRoute = async ({ request }) => {
  if (request.headers.get('HX-Request') === 'true') {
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
    return jsonResponse({ error: result.error }, result.status);
  }

  return jsonResponse(result.body, result.status, result.headers);
};
