import type { AppDb, StaffInvitationRecord } from '@/pkg/db';
import type { ApiResponse } from '@/pkg/http';
import type { findInviteByToken } from './invites.repo';

export type InviteTokenState =
  | { kind: 'none' }
  | { kind: 'valid'; invite: NonNullable<Awaited<ReturnType<typeof findInviteByToken>>> }
  | { kind: 'invalid'; message: string };

export type CreateInviteResult = ApiResponse<{ invite: StaffInvitationRecord; inviteUrl: string }, 400 | 409>;

export interface CreateStaffInviteParams {
  db: AppDb;
  invitedBy: string;
  origin: string;
  body: Record<string, unknown>;
}

export type RevokeInviteResult = ApiResponse<undefined, 404 | 409>;
