import type { AppDb, UserRecord } from '@/pkg/db';
import { fail, ok, type ApiResponse } from '@/pkg/http';
import type { AppAuth } from '@/features/auth';
import { isStaffRole } from '@/features/invites';
import {
  approveUser,
  deleteSessionsForUser,
  findUserAuthSummaryById,
  findUserById,
  findUserIdByEmail,
  listUsers,
  promoteBootstrapAdmin,
  setUserApprovalStatus,
} from './users.repo';

export type AdminUserActionResult = ApiResponse<{ message?: string }, 400 | 404>;
export type RemoveAdminUserResult = ApiResponse<undefined, 400>;

export async function listAllUsers(db: AppDb): Promise<UserRecord[]> {
  return listUsers(db);
}

export async function getAdminUserById(db: AppDb, userId: string): Promise<UserRecord | null> {
  return findUserById(db, userId);
}

export async function getUserAuthSummaryById(db: AppDb, userId: string) {
  return findUserAuthSummaryById(db, userId);
}

export async function getUserIdByEmail(db: AppDb, email: string): Promise<{ id: string } | null> {
  return findUserIdByEmail(db, email);
}

export async function ensureBootstrapAdminProfile(db: AppDb, userId: string): Promise<void> {
  await promoteBootstrapAdmin(db, userId);
}

export async function updateAdminUser(params: {
  db: AppDb;
  auth: AppAuth;
  headers: Headers;
  actorUserId: string;
  targetUserId: string;
  body: Record<string, unknown>;
}): Promise<AdminUserActionResult> {
  const { db, auth, headers, actorUserId, targetUserId, body } = params;
  const action = typeof body.action === 'string' ? body.action : '';

  const target = await findUserById(db, targetUserId);
  if (!target) {
    return fail(404, 'Không tìm thấy tài khoản.');
  }

  const isSelf = actorUserId === targetUserId;

  if (action === 'approve') {
    await approveUser(db, targetUserId);
    return ok({ message: 'Đã phê duyệt tài khoản.' });
  }

  if (action === 'reject' || action === 'set_pending') {
    if (isSelf) {
      return fail(400, 'Bạn không thể tự hủy phê duyệt tài khoản của chính mình.');
    }
    const nextStatus = action === 'reject' ? 'rejected' : 'pending';
    await setUserApprovalStatus(db, targetUserId, nextStatus);
    await deleteSessionsForUser(db, targetUserId);
    return ok({
      message: action === 'reject' ? 'Đã từ chối tài khoản.' : 'Đã chuyển về trạng thái chờ duyệt.',
    });
  }

  if (action === 'set_role') {
    if (!isStaffRole(body.role)) {
      return fail(400, 'Vai trò không hợp lệ.');
    }
    if (isSelf && body.role !== 'admin') {
      return fail(400, 'Bạn không thể tự hạ quyền Quản trị viên của chính mình.');
    }
    await auth.api.setRole({
      headers,
      body: { userId: targetUserId, role: body.role },
    });
    return ok({ message: 'Đã cập nhật vai trò.' });
  }

  if (action === 'ban') {
    if (isSelf) {
      return fail(400, 'Bạn không thể tự khóa tài khoản của chính mình.');
    }
    const banReason =
      typeof body.banReason === 'string' && body.banReason.trim()
        ? body.banReason.trim()
        : 'Tài khoản đã bị tạm khóa bởi Quản trị viên.';
    await auth.api.banUser({
      headers,
      body: { userId: targetUserId, banReason },
    });
    return ok({ message: 'Đã khóa tài khoản.' });
  }

  if (action === 'unban') {
    await auth.api.unbanUser({
      headers,
      body: { userId: targetUserId },
    });
    return ok({ message: 'Đã mở khóa tài khoản.' });
  }

  return fail(400, 'Hành động không được hỗ trợ.');
}

export async function removeAdminUser(params: {
  auth: AppAuth;
  headers: Headers;
  actorUserId: string;
  targetUserId: string;
}): Promise<RemoveAdminUserResult> {
  const { auth, headers, actorUserId, targetUserId } = params;
  if (actorUserId === targetUserId) {
    return fail(400, 'Bạn không thể tự xóa tài khoản của chính mình.');
  }

  await auth.api.removeUser({
    headers,
    body: { userId: targetUserId },
  });

  return ok();
}
