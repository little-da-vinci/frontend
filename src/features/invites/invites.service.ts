import { getDb, type AppDb, type StaffInvitationRecord } from '@/pkg/db';
import { resolveD1Binding } from '@/pkg/env';
import { createAuth } from '@/features/auth';
import { getUserIdByEmail } from '@/features/users';
import {
  findInviteById,
  findInviteByToken,
  insertInvite,
  listInvites,
  revokeInviteById,
  revokePendingInvitesForEmail,
} from './invites.repo';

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

export type InviteTokenState =
  | { kind: 'none' }
  | { kind: 'valid'; invite: NonNullable<Awaited<ReturnType<typeof findInviteByToken>>> }
  | { kind: 'invalid'; message: string };

export async function listAllInvites(db: AppDb): Promise<StaffInvitationRecord[]> {
  return listInvites(db);
}

export async function getInviteStateForToken(inviteToken: string): Promise<InviteTokenState> {
  if (!inviteToken) {
    return { kind: 'none' };
  }

  const d1 = resolveD1Binding();
  if (!d1) {
    return {
      kind: 'invalid',
      message: 'Cơ sở dữ liệu chưa được kết nối nên chưa thể xác thực liên kết mời.',
    };
  }

  try {
    const db = getDb(d1);
    const invite = await findInviteByToken(db, inviteToken);
    if (!invite) {
      return { kind: 'invalid', message: 'Liên kết mời không tồn tại hoặc đã bị xóa.' };
    }
    if (invite.status === 'revoked') {
      return { kind: 'invalid', message: 'Lời mời này đã bị Quản trị viên thu hồi.' };
    }
    if (invite.status === 'accepted') {
      return {
        kind: 'invalid',
        message: 'Lời mời này đã được kích hoạt trước đó. Hãy đăng nhập bên dưới.',
      };
    }
    if (invite.isExpired) {
      return {
        kind: 'invalid',
        message: 'Liên kết mời đã hết hạn. Vui lòng nhờ Quản trị viên gửi liên kết mới.',
      };
    }
    return { kind: 'valid', invite };
  } catch {
    return {
      kind: 'invalid',
      message: 'Không thể kết nối cơ sở dữ liệu để kiểm tra lời mời.',
    };
  }
}

export type CreateInviteResult =
  | { ok: true; invite: StaffInvitationRecord; inviteUrl: string }
  | { ok: false; status: 400 | 409; error: string };

export async function createStaffInvite(params: {
  db: AppDb;
  invitedBy: string;
  origin: string;
  body: Record<string, unknown>;
}): Promise<CreateInviteResult> {
  const { db, invitedBy, origin, body } = params;

  const rawEmail = typeof body.email === 'string' ? body.email : '';
  const email = normalizeEmail(rawEmail);
  const name = typeof body.name === 'string' ? body.name.trim() || null : null;
  const note = typeof body.note === 'string' ? body.note.trim() || null : null;
  const role = isStaffRole(body.role) ? body.role : 'teacher';
  const requiresApproval = Boolean(body.requiresApproval);

  if (!isValidEmail(email)) {
    return { ok: false, status: 400, error: 'Địa chỉ email không hợp lệ.' };
  }

  const existingUser = await getUserIdByEmail(db, email);
  if (existingUser) {
    return {
      ok: false,
      status: 409,
      error:
        'Email này đã có tài khoản trên hệ thống. Hãy duyệt hoặc chỉnh vai trò trực tiếp trong danh sách nhân sự.',
    };
  }

  const now = new Date();
  await revokePendingInvitesForEmail(db, email, now);

  const token = generateInviteToken();
  const expiresAt = new Date(now.getTime() + INVITE_TTL_DAYS * 24 * 60 * 60 * 1000);
  const id = crypto.randomUUID();

  const invite = await insertInvite(db, {
    id,
    email,
    name,
    role,
    requiresApproval,
    token,
    status: 'pending',
    note,
    invitedBy,
    expiresAt,
    createdAt: now,
    updatedAt: now,
  });

  const inviteUrl = `${origin}/login?invite=${encodeURIComponent(token)}`;
  return { ok: true, invite, inviteUrl };
}

export type RevokeInviteResult = { ok: true } | { ok: false; status: 404 | 409; error: string };

export async function revokeStaffInvite(db: AppDb, inviteId: string): Promise<RevokeInviteResult> {
  const existing = await findInviteById(db, inviteId);
  if (!existing) {
    return { ok: false, status: 404, error: 'Không tìm thấy lời mời.' };
  }
  if (existing.status === 'accepted') {
    return { ok: false, status: 409, error: 'Không thể thu hồi lời mời đã được kích hoạt.' };
  }

  await revokeInviteById(db, inviteId, new Date());
  return { ok: true };
}

export type AcceptInviteResult =
  | { ok: true; status: 200; body: Record<string, unknown>; headers?: Headers }
  | { ok: false; status: 400 | 404 | 409 | 410 | 500 | 503; error: string };

export async function acceptStaffInvite(params: {
  request: Request;
  body: Record<string, unknown>;
}): Promise<AcceptInviteResult> {
  const { request, body } = params;

  const d1 = resolveD1Binding();
  if (!d1) {
    return { ok: false, status: 503, error: 'Cơ sở dữ liệu Cloudflare D1 chưa được cấu hình.' };
  }

  const token = typeof body.token === 'string' ? body.token.trim() : '';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!token) {
    return { ok: false, status: 400, error: 'Thiếu mã lời mời.' };
  }
  if (password.length < 8 || password.length > 128) {
    return { ok: false, status: 400, error: 'Mật khẩu phải có từ 8 đến 128 ký tự.' };
  }

  try {
    const db = getDb(d1);
    const invite = await findInviteByToken(db, token);

    if (!invite) {
      return { ok: false, status: 404, error: 'Liên kết mời không tồn tại.' };
    }
    if (invite.status === 'revoked') {
      return { ok: false, status: 410, error: 'Lời mời này đã bị Quản trị viên thu hồi.' };
    }
    if (invite.status === 'accepted') {
      return {
        ok: false,
        status: 409,
        error: 'Lời mời này đã được sử dụng. Vui lòng đăng nhập tại cổng Giảng viên.',
      };
    }
    if (invite.isExpired) {
      return {
        ok: false,
        status: 410,
        error: 'Liên kết mời đã hết hạn. Vui lòng nhờ Quản trị viên tạo lời mời mới.',
      };
    }

    const existingUser = await getUserIdByEmail(db, invite.email);
    if (existingUser) {
      return {
        ok: false,
        status: 409,
        error:
          'Email này đã có tài khoản trên hệ thống. Vui lòng đăng nhập bằng Google hoặc mật khẩu đã thiết lập.',
      };
    }

    const displayName = name || invite.name || invite.email.split('@')[0] || 'Giảng viên';
    const role = isStaffRole(invite.role) ? invite.role : 'teacher';
    const approvalStatus = invite.requiresApproval ? 'pending' : 'approved';

    const auth = createAuth(undefined, request);
    await auth.api.createUser({
      body: {
        email: invite.email,
        password,
        name: displayName,
        role: role as 'admin',
        data: {
          approvalStatus,
          emailVerified: true,
        },
      },
    });

    if (invite.requiresApproval) {
      return {
        ok: true,
        status: 200,
        body: {
          ok: true,
          status: 'pending_approval',
          message: 'Tài khoản đã được tạo! Vui lòng chờ Quản trị viên phê duyệt trước khi đăng nhập.',
        },
      };
    }

    const signInRes = await auth.api.signInEmail({
      body: {
        email: invite.email,
        password,
      },
      headers: request.headers,
      asResponse: true,
    });

    const responseHeaders = new Headers();
    const setCookies =
      typeof signInRes.headers.getSetCookie === 'function' ? signInRes.headers.getSetCookie() : [];
    for (const cookie of setCookies) {
      responseHeaders.append('Set-Cookie', cookie);
    }
    if (setCookies.length === 0) {
      const singleCookie = signInRes.headers.get('set-cookie');
      if (singleCookie) responseHeaders.set('Set-Cookie', singleCookie);
    }

    return {
      ok: true,
      status: 200,
      headers: responseHeaders,
      body: {
        ok: true,
        status: 'approved',
        message: 'Kích hoạt tài khoản thành công! Đang chuyển hướng...',
      },
    };
  } catch (err) {
    console.error('Invite accept error:', err);
    const message = err instanceof Error ? err.message : 'Không thể kích hoạt tài khoản.';
    return { ok: false, status: 500, error: message };
  }
}
