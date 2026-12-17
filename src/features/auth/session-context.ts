import { getDb } from '@/pkg/db';
import { resolveD1Binding } from '@/pkg/env';
import { createGuestAbility, defineAbilityFor, type AppAbility } from './ability';
import { createAuth, type AppAuth } from './auth.service';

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

export type ResolveSessionResult =
  | ({ ok: true } & AuthSessionData)
  | { ok: false; status: 503; code: 'DB_NOT_CONFIGURED' | 'DB_ERROR'; message: string };

export interface MiddlewareSessionState {
  session: StaffSession | null;
  user: StaffUser | null;
  ability: AppAbility;
  authError: string | null;
}

/** Fast pre-check so public requests without a session cookie skip auth/DB work. */
export function hasSessionCookie(request: Request): boolean {
  const cookieHeader = request.headers.get('cookie');
  return Boolean(cookieHeader?.includes('session_token='));
}

/**
 * Resolve the current session from the signed JWT cookie cache (or DB when bypassed).
 * Returns the CASL ability built from the verified session user's role.
 */
export async function resolveRequestSession(
  request: Request,
  options?: { disableCookieCache?: boolean },
): Promise<ResolveSessionResult> {
  const d1 = resolveD1Binding();
  if (!d1) {
    return {
      ok: false,
      status: 503,
      code: 'DB_NOT_CONFIGURED',
      message: 'Cơ sở dữ liệu Cloudflare D1 chưa được cấu hình (thiếu binding DB).',
    };
  }

  try {
    const db = getDb(d1);
    const auth = createAuth(undefined, request);
    const rawSession = await auth.api.getSession({
      headers: request.headers,
      ...(options?.disableCookieCache ? { query: { disableCookieCache: true } } : {}),
    });

    if (!rawSession?.user) {
      return {
        ok: true,
        auth,
        db,
        session: null,
        user: null,
        ability: createGuestAbility(),
      };
    }

    const user = rawSession.user as StaffUser;
    const session: StaffSession = { ...rawSession, user };
    return {
      ok: true,
      auth,
      db,
      session,
      user,
      ability: defineAbilityFor(user),
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể kết nối cơ sở dữ liệu.';
    return {
      ok: false,
      status: 503,
      code: 'DB_ERROR',
      message,
    };
  }
}

/** Resolve session + CASL ability for Astro middleware without failing public pages. */
export async function resolveMiddlewareSession(request: Request): Promise<MiddlewareSessionState> {
  if (!hasSessionCookie(request)) {
    return {
      session: null,
      user: null,
      ability: createGuestAbility(),
      authError: null,
    };
  }

  const resolved = await resolveRequestSession(request);
  if (!resolved.ok) {
    return {
      session: null,
      user: null,
      ability: createGuestAbility(),
      authError: resolved.message,
    };
  }

  return {
    session: resolved.session,
    user: resolved.user,
    ability: resolved.ability,
    authError: null,
  };
}
