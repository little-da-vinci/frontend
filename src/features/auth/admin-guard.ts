import { fail, ok } from '@/pkg/http';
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

  const { auth, db, session, user, ability } = resolved.data;
  const statusCheck = checkUserAccountStatus(user, {
    unauthorizedMessage: 'Vui lòng đăng nhập bằng tài khoản Quản trị viên.',
  });
  if (!statusCheck.ok) {
    return statusCheck;
  }

  if (!session || statusCheck.data.role !== 'admin') {
    return fail(403, 'Chỉ Quản trị viên mới có quyền truy cập chức năng này.', 'FORBIDDEN');
  }

  return ok({ auth, db, session, user: statusCheck.data, ability });
}
