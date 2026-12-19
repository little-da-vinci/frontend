import { getDb } from '@/pkg/db';
import { resolveD1Binding } from '@/pkg/env';
import { fail, ok } from '@/pkg/http';
import { createGuestAbility, defineAbilityFor } from './ability';
import { createAuth } from './auth.service';
import type {
  MiddlewareSessionState,
  ResolveSessionResult,
  StaffSession,
  StaffUser,
} from './session-context.types';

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
    return fail(
      503,
      'Cơ sở dữ liệu Cloudflare D1 chưa được cấu hình (thiếu binding DB).',
      'DB_NOT_CONFIGURED',
    );
  }

  try {
    const db = getDb(d1);
    const auth = createAuth(undefined, request);
    const rawSession = await auth.api.getSession({
      headers: request.headers,
      ...(options?.disableCookieCache ? { query: { disableCookieCache: true } } : {}),
    });

    if (!rawSession?.user) {
      return ok({
        auth,
        db,
        session: null,
        user: null,
        ability: createGuestAbility(),
      });
    }

    const user = rawSession.user as StaffUser;
    const session: StaffSession = { ...rawSession, user };
    return ok({
      auth,
      db,
      session,
      user,
      ability: defineAbilityFor(user),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Không thể kết nối cơ sở dữ liệu.';
    return fail(503, message, 'DB_ERROR');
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
      authError: resolved.error,
    };
  }

  return {
    session: resolved.data.session,
    user: resolved.data.user,
    ability: resolved.data.ability,
    authError: null,
  };
}
