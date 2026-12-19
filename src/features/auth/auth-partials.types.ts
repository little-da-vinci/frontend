export type AuthMessageVariant = 'success' | 'warning' | 'error';

export interface SignedInUserProfile {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  role: string | null;
  approvalStatus: string | null;
}

export type InviteAcceptFormDataResult =
  { ok: true; body: { token: string; name: string; password: string } } | { ok: false; error: string };

export interface SignInResponsePayload {
  message?: string;
  error?: string;
  user: SignedInUserProfile | null;
}
