import type { APIRoute } from 'astro';
import { acceptStaffInvite } from '@/features/invites';
import { jsonResponse, readJsonObject } from '@/pkg/http';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  const body = await readJsonObject(request);
  if (!body) {
    return jsonResponse({ error: 'Dữ liệu gửi lên không hợp lệ.' }, 400);
  }

  const result = await acceptStaffInvite({ request, body });
  if (!result.ok) {
    return jsonResponse({ error: result.error }, result.status);
  }

  return jsonResponse(result.body, result.status, result.headers);
};
