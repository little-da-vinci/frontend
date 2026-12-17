import type { APIRoute } from 'astro';
import { acceptStaffInvite } from '@/features/invites';
import { jsonResponse } from '@/pkg/http';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Dữ liệu gửi lên không hợp lệ.' }, 400);
  }

  const result = await acceptStaffInvite({ request, body });
  if (!result.ok) {
    return jsonResponse({ error: result.error }, result.status);
  }

  return jsonResponse(result.body, result.status, result.headers);
};
