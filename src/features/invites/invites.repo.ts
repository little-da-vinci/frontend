import { and, desc, eq, gt } from 'drizzle-orm';
import { schema, type AppDb } from '@/pkg/db';

/** Find the newest active (pending and unexpired) invitation for an email. */
export async function findActiveInviteByEmail(db: AppDb, email: string) {
  const normalized = email.trim().toLowerCase();
  const now = new Date();
  const rows = await db
    .select()
    .from(schema.staffInvitation)
    .where(
      and(
        eq(schema.staffInvitation.email, normalized),
        eq(schema.staffInvitation.status, 'pending'),
        gt(schema.staffInvitation.expiresAt, now),
      ),
    )
    .orderBy(desc(schema.staffInvitation.createdAt))
    .limit(1);

  return rows[0] ?? null;
}

/** Look up an invitation by token and derive expiry/usability flags. */
export async function findInviteByToken(db: AppDb, token: string) {
  const trimmed = token.trim();
  if (!trimmed) return null;

  const rows = await db
    .select()
    .from(schema.staffInvitation)
    .where(eq(schema.staffInvitation.token, trimmed))
    .limit(1);

  const invite = rows[0];
  if (!invite) return null;

  const isExpired = invite.expiresAt.getTime() <= Date.now();
  const effectiveStatus = invite.status === 'pending' && isExpired ? 'expired' : invite.status;

  return {
    ...invite,
    isExpired,
    effectiveStatus,
    isUsable: invite.status === 'pending' && !isExpired,
  };
}

/** Mark all pending invitations for an email as accepted. */
export async function markEmailInvitesAccepted(db: AppDb, email: string) {
  const normalized = email.trim().toLowerCase();
  const now = new Date();
  await db
    .update(schema.staffInvitation)
    .set({
      status: 'accepted',
      acceptedAt: now,
      updatedAt: now,
    })
    .where(and(eq(schema.staffInvitation.email, normalized), eq(schema.staffInvitation.status, 'pending')));
}
