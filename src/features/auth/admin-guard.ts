import { checkUserAccountStatus, type AbilityContext, type AbilityGateResult } from './guards';
import { resolveRequestSession } from './session-context';

export type AdminContext = AbilityContext;
export type AdminGateResult = AbilityGateResult;

/**
 * Verify that the incoming request has an active, approved, unbanned admin session.
 * Bypasses cookie cache so role changes and bans apply immediately on admin routes.
 * Switch to `requireAbility(request, 'manage', 'all', ...)` once CASL rules are enabled.
 */
export async function requireAdmin(request: Request): Promise<AdminGateResult> {
  const resolved = await resolveRequestSession(request, { disableCookieCache: true });
  if (!resolved.ok) {
    return resolved;
  }

  const statusCheck = checkUserAccountStatus(resolved.user, {
    unauthorizedMessage: 'Vui lòng đăng nhập bằng tài khoản Quản trị viên.',
  });
  if (!statusCheck.ok) {
    return statusCheck;
  }

  if (!resolved.session || statusCheck.user.role !== 'admin') {
    return {
      ok: false,
      status: 403,
      code: 'FORBIDDEN',
      message: 'Chỉ Quản trị viên mới có quyền truy cập chức năng này.',
    };
  }

  return {
    ok: true,
    ctx: {
      auth: resolved.auth,
      db: resolved.db,
      session: resolved.session,
      user: statusCheck.user,
      ability: resolved.ability,
    },
  };
}
