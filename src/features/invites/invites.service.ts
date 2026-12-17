import { getDb, type AppDb, type StaffInvitationRecord } from '@/pkg/db';
import { resolveD1Binding } from '@/pkg/env';
import { getUserIdByEmail } from '@/features/users';
import {
  DEFAULT_STAFF_ROLE,
  generateInviteToken,
  INVITE_TTL_DAYS,
  isStaffRole,
  isValidEmail,
  normalizeEmail,
} from './invites.constants';
import {
  findInviteById,
  findInviteByToken,
  insertInvite,
  listInvites,
  revokeInviteById,
  revokePendingInvitesForEmail,
} from './invites.repo';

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
  const role = isStaffRole(body.role) ? body.role : DEFAULT_STAFF_ROLE;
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
