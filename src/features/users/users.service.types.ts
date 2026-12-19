import type { AppDb } from '@/pkg/db';
import type { ApiResponse } from '@/pkg/http';
import type { AppAuth } from '@/features/auth';

export type AdminUserActionResult = ApiResponse<{ message?: string }, 400 | 404>;
export type RemoveAdminUserResult = ApiResponse<undefined, 400>;

export interface UpdateAdminUserParams {
  db: AppDb;
  auth: AppAuth;
  headers: Headers;
  actorUserId: string;
  targetUserId: string;
  body: Record<string, unknown>;
}

export interface RemoveAdminUserParams {
  auth: AppAuth;
  headers: Headers;
  actorUserId: string;
  targetUserId: string;
}
