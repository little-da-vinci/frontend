export { createAuth, type AppAuth } from './auth.service';
export {
  createGuestAbility,
  defineAbilityFor,
  filterByAbility,
  type AbilityRequirement,
  type AbilityUser,
  type AppAbility,
  type AppAction,
  type AppSubject,
} from './ability';
export {
  checkUserAbility,
  checkUserAccountStatus,
  requireAbility,
  requireLocalsAbility,
  type AbilityContext,
  type AbilityGateFailure,
  type AbilityGateResult,
  type AbilityGateStatus,
  type GuardOptions,
} from './guards';
export {
  hasSessionCookie,
  resolveMiddlewareSession,
  resolveRequestSession,
  type AuthSessionData,
  type MiddlewareSessionState,
  type ResolveSessionResult,
  type StaffSession,
  type StaffUser,
} from './session-context';
export { requireAdmin, type AdminContext, type AdminGateResult } from './admin-guard';
export { authClient, signIn, signOut, useSession } from './auth.client';
export {
  AUTH_MESSAGE_CLASSES,
  buildCookieHeaderWithSetCookies,
  copySetCookies,
  parseInviteAcceptFormData,
  parseSignInResponsePayload,
  renderAuthMessage,
  renderInvitePendingCard,
  type AuthMessageVariant,
  type SignedInUserProfile,
} from './auth-partials';
