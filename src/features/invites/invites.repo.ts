import { and, desc, eq, gt } from 'drizzle-orm';
import { schema, type AppDb, type StaffInvitationRecord } from '@/pkg/db';

export type NewStaffInvitation = typeof schema.staffInvitation.$inferInsert;

export async function listInvites(db: AppDb): Promise<StaffInvitationRecord[]> {
  return db.select().from(schema.staffInvitation).orderBy(desc(schema.staffInvitation.createdAt));
}

export async function findInviteById(db: AppDb, inviteId: string): Promise<StaffInvitationRecord | null> {
  const rows = await db
    .select()
    .from(schema.staffInvitation)
    .where(eq(schema.staffInvitation.id, inviteId))
    .limit(1);
  return rows.at(0) ?? null;
}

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

  return rows.at(0) ?? null;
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

  const invite = rows.at(0);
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

/** Revoke any existing pending invitations for an email. */
export async function revokePendingInvitesForEmail(db: AppDb, email: string, now: Date): Promise<void> {
  await db
    .update(schema.staffInvitation)
    .set({ status: 'revoked', updatedAt: now })
    .where(and(eq(schema.staffInvitation.email, email), eq(schema.staffInvitation.status, 'pending')));
}

export async function insertInvite(db: AppDb, values: NewStaffInvitation): Promise<StaffInvitationRecord> {
  const [invite] = await db.insert(schema.staffInvitation).values(values).returning();
  return invite;
}

export async function revokeInviteById(db: AppDb, inviteId: string, now: Date): Promise<void> {
  await db
    .update(schema.staffInvitation)
    .set({ status: 'revoked', updatedAt: now })
    .where(eq(schema.staffInvitation.id, inviteId));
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
