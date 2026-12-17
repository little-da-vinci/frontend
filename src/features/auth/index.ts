export { createAuth, type AppAuth } from './auth.service';
export { requireAdmin, type AdminContext, type AdminGateResult } from './admin-guard';
export { authClient, signIn, signOut, useSession } from './auth.client';
