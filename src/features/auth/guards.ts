import type { getDb } from '@/pkg/db';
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

export type AbilityGateFailure = {
  ok: false;
  status: 401 | 403 | 503;
  code: string;
  message: string;
};

export type AbilityGateResult = { ok: true; ctx: AbilityContext } | AbilityGateFailure;

export interface GuardOptions {
  disableCookieCache?: boolean;
  unauthorizedMessage?: string;
  forbiddenMessage?: string;
}

export function checkUserAccountStatus(
  user: StaffUser | null | undefined,
  options?: Pick<GuardOptions, 'unauthorizedMessage'>,
): { ok: true; user: StaffUser } | AbilityGateFailure {
  if (!user) {
    return {
      ok: false,
      status: 401,
      code: 'UNAUTHORIZED',
      message: options?.unauthorizedMessage ?? 'Vui lòng đăng nhập để tiếp tục.',
    };
  }

  if (user.banned) {
    return {
      ok: false,
      status: 403,
      code: 'BANNED_USER',
      message: 'Tài khoản của bạn đã bị tạm khóa.',
    };
  }

  if (user.approvalStatus !== 'approved') {
    return {
      ok: false,
      status: 403,
      code: 'PENDING_APPROVAL',
      message: 'Tài khoản chưa được phê duyệt.',
    };
  }

  return { ok: true, user };
}

export function checkUserAbility(
  user: StaffUser | null | undefined,
  ability: AppAbility,
  action: AppAction,
  subject: AppSubject,
  options?: Pick<GuardOptions, 'unauthorizedMessage' | 'forbiddenMessage'>,
): { ok: true } | AbilityGateFailure {
  const statusCheck = checkUserAccountStatus(user, options);
  if (!statusCheck.ok) {
    return statusCheck;
  }

  if (!ability.can(action, subject)) {
    return {
      ok: false,
      status: 403,
      code: 'FORBIDDEN',
      message: options?.forbiddenMessage ?? 'Bạn không có quyền thực hiện thao tác này.',
    };
  }

  return { ok: true };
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

  const check = checkUserAbility(resolved.user, resolved.ability, action, subject, options);
  if (!check.ok) {
    return check;
  }

  if (!resolved.session || !resolved.user) {
    return {
      ok: false,
      status: 401,
      code: 'UNAUTHORIZED',
      message: options?.unauthorizedMessage ?? 'Vui lòng đăng nhập để tiếp tục.',
    };
  }

  return {
    ok: true,
    ctx: {
      auth: resolved.auth,
      db: resolved.db,
      session: resolved.session,
      user: resolved.user,
      ability: resolved.ability,
    },
  };
}

/** Synchronous CASL guard against already-resolved Astro.locals from middleware. */
export function requireLocalsAbility(
  locals: { user: StaffUser | null; ability: AppAbility; authError?: string | null },
  action: AppAction,
  subject: AppSubject,
  options?: Pick<GuardOptions, 'unauthorizedMessage' | 'forbiddenMessage'>,
): { ok: true; user: StaffUser; ability: AppAbility } | AbilityGateFailure {
  if (locals.authError && !locals.user) {
    return {
      ok: false,
      status: 503,
      code: 'DB_ERROR',
      message: locals.authError,
    };
  }

  const check = checkUserAbility(locals.user, locals.ability, action, subject, options);
  if (!check.ok) {
    return check;
  }

  if (!locals.user) {
    return {
      ok: false,
      status: 401,
      code: 'UNAUTHORIZED',
      message: options?.unauthorizedMessage ?? 'Vui lòng đăng nhập để tiếp tục.',
    };
  }

  return { ok: true, user: locals.user, ability: locals.ability };
}
