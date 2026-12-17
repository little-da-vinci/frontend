import { desc, eq } from 'drizzle-orm';
import { schema, type AppDb, type UserRecord } from '@/pkg/db';

export async function listUsers(db: AppDb): Promise<UserRecord[]> {
  return db.select().from(schema.user).orderBy(desc(schema.user.createdAt));
}

export async function findUserById(db: AppDb, userId: string): Promise<UserRecord | null> {
  const rows = await db.select().from(schema.user).where(eq(schema.user.id, userId)).limit(1);
  return rows.at(0) ?? null;
}

export async function findUserAuthSummaryById(db: AppDb, userId: string) {
  const rows = await db
    .select({
      id: schema.user.id,
      email: schema.user.email,
      role: schema.user.role,
      approvalStatus: schema.user.approvalStatus,
      banned: schema.user.banned,
    })
    .from(schema.user)
    .where(eq(schema.user.id, userId))
    .limit(1);
  return rows.at(0) ?? null;
}

export async function findUserIdByEmail(db: AppDb, email: string): Promise<{ id: string } | null> {
  const rows = await db
    .select({ id: schema.user.id })
    .from(schema.user)
    .where(eq(schema.user.email, email))
    .limit(1);
  return rows.at(0) ?? null;
}

export async function approveUser(db: AppDb, userId: string): Promise<void> {
  await db
    .update(schema.user)
    .set({
      approvalStatus: 'approved',
      banned: false,
      banReason: null,
      banExpires: null,
      updatedAt: new Date(),
    })
    .where(eq(schema.user.id, userId));
}

export async function setUserApprovalStatus(
  db: AppDb,
  userId: string,
  approvalStatus: 'pending' | 'rejected',
): Promise<void> {
  await db
    .update(schema.user)
    .set({ approvalStatus, updatedAt: new Date() })
    .where(eq(schema.user.id, userId));
}

export async function promoteBootstrapAdmin(db: AppDb, userId: string): Promise<void> {
  await db
    .update(schema.user)
    .set({
      role: 'admin',
      approvalStatus: 'approved',
      updatedAt: new Date(),
    })
    .where(eq(schema.user.id, userId));
}

export async function deleteSessionsForUser(db: AppDb, userId: string): Promise<void> {
  await db.delete(schema.session).where(eq(schema.session.userId, userId));
}
