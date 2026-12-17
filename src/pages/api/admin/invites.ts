import type { APIRoute } from 'astro';
import { and, desc, eq } from 'drizzle-orm';
import { schema } from '@/pkg/db';
import { requireAdmin } from '@/features/auth';
import {
  INVITE_TTL_DAYS,
  generateInviteToken,
  isStaffRole,
  isValidEmail,
  normalizeEmail,
} from '@/features/invites';
import { jsonResponse } from '@/pkg/http';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const gate = await requireAdmin(request);
  if (!gate.ok) {
    return jsonResponse({ error: gate.message, code: gate.code }, gate.status);
  }

  const invites = await gate.ctx.db
    .select()
    .from(schema.staffInvitation)
    .orderBy(desc(schema.staffInvitation.createdAt));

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

  const rawEmail = typeof body.email === 'string' ? body.email : '';
  const email = normalizeEmail(rawEmail);
  const name = typeof body.name === 'string' ? body.name.trim() || null : null;
  const note = typeof body.note === 'string' ? body.note.trim() || null : null;
  const role = isStaffRole(body.role) ? body.role : 'teacher';
  const requiresApproval = Boolean(body.requiresApproval);

  if (!isValidEmail(email)) {
    return jsonResponse({ error: 'Địa chỉ email không hợp lệ.' }, 400);
  }

  const { db, session } = gate.ctx;

  const existingUser = await db
    .select({ id: schema.user.id })
    .from(schema.user)
    .where(eq(schema.user.email, email))
    .limit(1);

  if (existingUser[0]) {
    return jsonResponse(
      {
        error:
          'Email này đã có tài khoản trên hệ thống. Hãy duyệt hoặc chỉnh vai trò trực tiếp trong danh sách nhân sự.',
      },
      409,
    );
  }

  const now = new Date();
  await db
    .update(schema.staffInvitation)
    .set({ status: 'revoked', updatedAt: now })
    .where(and(eq(schema.staffInvitation.email, email), eq(schema.staffInvitation.status, 'pending')));

  const token = generateInviteToken();
  const expiresAt = new Date(now.getTime() + INVITE_TTL_DAYS * 24 * 60 * 60 * 1000);
  const id = crypto.randomUUID();

  const [invite] = await db
    .insert(schema.staffInvitation)
    .values({
      id,
      email,
      name,
      role,
      requiresApproval,
      token,
      status: 'pending',
      note,
      invitedBy: session.user.id,
      expiresAt,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  const origin = new URL(request.url).origin;
  const inviteUrl = `${origin}/login?invite=${encodeURIComponent(token)}`;

  return jsonResponse({ invite, inviteUrl }, 201);
};
