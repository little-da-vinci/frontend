export { createAuth } from './auth.service';
export type { AppAuth } from './auth.service.types';
export { createGuestAbility, defineAbilityFor, filterByAbility } from './ability';
export type { AbilityRequirement, AbilityUser, AppAbility, AppAction, AppSubject } from './ability.types';
export { checkUserAbility, checkUserAccountStatus, requireAbility, requireLocalsAbility } from './guards';
export type {
  AbilityContext,
  AbilityGateFailure,
  AbilityGateResult,
  AbilityGateStatus,
  AuthLocalsInput,
  GuardOptions,
} from './guards.types';
export { hasSessionCookie, resolveMiddlewareSession, resolveRequestSession } from './session-context';
export type {
  AuthSessionData,
  MiddlewareSessionState,
  RawAuthSession,
  ResolveSessionResult,
  StaffSession,
  StaffUser,
} from './session-context.types';
export { requireAdmin } from './admin-guard';
export type { AdminContext, AdminGateResult } from './admin-guard.types';
export { authClient, signIn, signOut, useSession } from './auth.client';
export {
  AUTH_MESSAGE_CLASSES,
  buildCookieHeaderWithSetCookies,
  copySetCookies,
  parseInviteAcceptFormData,
  parseSignInResponsePayload,
  renderAuthMessage,
  renderInvitePendingCard,
} from './auth-partials';
export type {
  AuthMessageVariant,
  InviteAcceptFormDataResult,
  SignedInUserProfile,
  SignInResponsePayload,
} from './auth-partials.types';
