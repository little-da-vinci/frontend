import type { getDb } from '@/pkg/db';
import { fail, ok, type ApiFailure, type ApiResponse } from '@/pkg/http';
import type { AppAbility, AppAction, AppSubject } from './ability';
import type { AppAuth } from './auth.service';
import { resolveRequestSession, type StaffSession, type StaffUser } from './session-context';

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

export function checkUserAccountStatus(
  user: StaffUser | null | undefined,
  options?: Pick<GuardOptions, 'unauthorizedMessage'>,
): ApiResponse<StaffUser, 401 | 403> {
  if (!user) {
    return fail(401, options?.unauthorizedMessage ?? 'Vui lòng đăng nhập để tiếp tục.', 'UNAUTHORIZED');
  }

  if (user.banned) {
    return fail(403, 'Tài khoản của bạn đã bị tạm khóa.', 'BANNED_USER');
  }

  if (user.approvalStatus !== 'approved') {
    return fail(403, 'Tài khoản chưa được phê duyệt.', 'PENDING_APPROVAL');
  }

  return ok(user);
}

export function checkUserAbility(
  user: StaffUser | null | undefined,
  ability: AppAbility,
  action: AppAction,
  subject: AppSubject,
  options?: Pick<GuardOptions, 'unauthorizedMessage' | 'forbiddenMessage'>,
): ApiResponse<undefined, 401 | 403> {
  const statusCheck = checkUserAccountStatus(user, options);
  if (!statusCheck.ok) {
    return statusCheck;
  }

  if (!ability.can(action, subject)) {
    return fail(403, options?.forbiddenMessage ?? 'Bạn không có quyền thực hiện thao tác này.', 'FORBIDDEN');
  }

  return ok();
}

/**
 * Authorize an API route or server component using the signed session token (or DB if bypassed)
 * and the user's CASL ability.
 */
export async function requireAbility(
  request: Request,
  action: AppAction,
  subject: AppSubject,
  options?: GuardOptions,
): Promise<AbilityGateResult> {
  const resolved = await resolveRequestSession(request, {
    disableCookieCache: options?.disableCookieCache,
  });
  if (!resolved.ok) {
    return resolved;
  }

  const { auth, db, session, user, ability } = resolved.data;
  const check = checkUserAbility(user, ability, action, subject, options);
  if (!check.ok) {
    return check;
  }

  if (!session || !user) {
    return fail(401, options?.unauthorizedMessage ?? 'Vui lòng đăng nhập để tiếp tục.', 'UNAUTHORIZED');
  }

  return ok({ auth, db, session, user, ability });
}

/** Synchronous CASL guard against already-resolved Astro.locals from middleware. */
export function requireLocalsAbility(
  locals: { user: StaffUser | null; ability: AppAbility; authError?: string | null },
  action: AppAction,
  subject: AppSubject,
  options?: Pick<GuardOptions, 'unauthorizedMessage' | 'forbiddenMessage'>,
): ApiResponse<{ user: StaffUser; ability: AppAbility }, AbilityGateStatus> {
  if (locals.authError && !locals.user) {
    return fail(503, locals.authError, 'DB_ERROR');
  }

  const check = checkUserAbility(locals.user, locals.ability, action, subject, options);
  if (!check.ok) {
    return check;
  }

  if (!locals.user) {
    return fail(401, options?.unauthorizedMessage ?? 'Vui lòng đăng nhập để tiếp tục.', 'UNAUTHORIZED');
  }

  return ok({ user: locals.user, ability: locals.ability });
}
