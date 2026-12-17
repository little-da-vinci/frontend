export type StaffRole = 'admin' | 'instructor' | 'content_creator';
export type ApprovalStatus = 'approved' | 'pending' | 'rejected';

export const DEFAULT_STAFF_ROLE: StaffRole = 'instructor';
export const STAFF_ROLES: readonly StaffRole[] = ['instructor', 'content_creator', 'admin'] as const;
export const APPROVAL_STATUSES: readonly ApprovalStatus[] = ['approved', 'pending', 'rejected'] as const;

export const INVITE_TTL_DAYS = 14;

export const ROLE_LABELS: Record<string, string> = {
  admin: 'Quản trị viên',
  instructor: 'Giảng viên / Mentor',
  content_creator: 'Biên tập nội dung',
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
  return value === 'admin' || value === 'instructor' || value === 'content_creator';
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
