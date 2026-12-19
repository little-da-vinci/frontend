import type { getDb } from '@/pkg/db';
import type { ApiResponse } from '@/pkg/http';
import type { AppAbility } from './ability.types';
import type { AppAuth } from './auth.service.types';

export type RawAuthSession = NonNullable<Awaited<ReturnType<AppAuth['api']['getSession']>>>;

export type StaffUser = RawAuthSession['user'] & {
  role?: string;
  approvalStatus?: string;
  banned?: boolean;
};

export type StaffSession = Omit<RawAuthSession, 'user'> & {
  user: StaffUser;
};

export interface AuthSessionData {
  auth: AppAuth;
  db: ReturnType<typeof getDb>;
  session: StaffSession | null;
  user: StaffUser | null;
  ability: AppAbility;
}

export type ResolveSessionResult = ApiResponse<AuthSessionData, 503>;

export interface MiddlewareSessionState {
  session: StaffSession | null;
  user: StaffUser | null;
  ability: AppAbility;
  authError: string | null;
}
