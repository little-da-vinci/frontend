import { and, desc, eq, gt } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import * as schema from '@/pkg/db/schema';

export type StaffRole = 'teacher' | 'admin';
export type ApprovalStatus = 'approved' | 'pending' | 'rejected';

export const STAFF_ROLES: readonly StaffRole[] = ['teacher', 'admin'] as const;
export const APPROVAL_STATUSES: readonly ApprovalStatus[] = ['approved', 'pending', 'rejected'] as const;

export const INVITE_TTL_DAYS = 14;

export const ROLE_LABELS: Record<string, string> = {
  admin: 'Quản trị viên',
  teacher: 'Giảng viên / Mentor',
};

export const APPROVAL_LABELS: Record<string, string> = {
  approved: 'Đã phê duyệt',
  pending: 'Chờ phê duyệt',
  rejected: 'Đã từ chối',
};

export const INVITE_STATUS_LABELS: Record<string, string> = {
  pending: 'Đang chờ nhận',
  accepted: 'Đã kích hoạt',
  revoked: 'Đã thu hồi',
  expired: 'Đã hết hạn',
};

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
}

export function isStaffRole(value: unknown): value is StaffRole {
  return value === 'teacher' || value === 'admin';
}

export function isApprovalStatus(value: unknown): value is ApprovalStatus {
  return value === 'approved' || value === 'pending' || value === 'rejected';
}

/** Generate a URL-safe random token using Web Crypto (Cloudflare Workers compatible). */
export function generateInviteToken(byteLength = 24): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  let binary = '';
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

type Db = PostgresJsDatabase<typeof schema>;

/** Find the newest active (pending and unexpired) invitation for a normalized email. */
export async function findActiveInviteByEmail(db: Db, email: string) {
  const normalized = normalizeEmail(email);
  const now = new Date();
  const rows = await db
    .select()
    .from(schema.staffInvitation)
    .where(
      and(
        eq(schema.staffInvitation.email, normalized),
        eq(schema.staffInvitation.status, 'pending'),
        gt(schema.staffInvitation.expiresAt, now)
      )
    )
    .orderBy(desc(schema.staffInvitation.createdAt))
    .limit(1);

  return rows[0] ?? null;
}

/** Look up an invitation by token and derive expiry/usability flags. */
export async function findInviteByToken(db: Db, token: string) {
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
export async function markEmailInvitesAccepted(db: Db, email: string) {
  const normalized = normalizeEmail(email);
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
