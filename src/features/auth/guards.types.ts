import type { getDb } from '@/pkg/db';
import type { ApiFailure, ApiResponse } from '@/pkg/http';
import type { AppAbility } from './ability.types';
import type { AppAuth } from './auth.service.types';
import type { StaffSession, StaffUser } from './session-context.types';

export interface AbilityContext {
  auth: AppAuth;
  db: ReturnType<typeof getDb>;
  session: StaffSession;
  user: StaffUser;
  ability: AppAbility;
}

export type AbilityGateStatus = 401 | 403 | 503;
export type AbilityGateFailure = ApiFailure<AbilityGateStatus>;
export type AbilityGateResult = ApiResponse<AbilityContext, AbilityGateStatus>;

export interface GuardOptions {
  disableCookieCache?: boolean;
  unauthorizedMessage?: string;
  forbiddenMessage?: string;
}

export interface AuthLocalsInput {
  user: StaffUser | null;
  ability: AppAbility;
  authError?: string | null;
}
