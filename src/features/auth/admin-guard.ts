import { requireAbility, type AbilityContext, type AbilityGateResult } from './guards';

export type AdminContext = AbilityContext;
export type AdminGateResult = AbilityGateResult;

/**
 * Verify that the incoming request has an active, approved, unbanned admin session.
 * Bypasses cookie cache so role changes and bans apply immediately on admin routes.
 */
export async function requireAdmin(request: Request): Promise<AdminGateResult> {
  return requireAbility(request, 'manage', 'all', {
    disableCookieCache: true,
    unauthorizedMessage: 'Vui lòng đăng nhập bằng tài khoản Quản trị viên.',
    forbiddenMessage: 'Chỉ Quản trị viên mới có quyền truy cập chức năng này.',
  });
}
