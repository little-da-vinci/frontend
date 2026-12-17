import { escapeHtml } from '../../pkg/http/index.ts';

export type AuthMessageVariant = 'success' | 'warning' | 'error';

export interface SignedInUserProfile {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  role: string | null;
  approvalStatus: string | null;
}

export const AUTH_MESSAGE_CLASSES: Record<AuthMessageVariant, string> = {
  success:
    'text-xs font-semibold p-3.5 rounded-[12px] bg-brand-lime-50 border border-brand-lime-border text-brand-lime-ink block',
  warning:
    'text-xs font-semibold p-3.5 rounded-[12px] bg-amber-50 border border-amber-300 text-amber-900 block',
  error:
    'text-xs font-semibold p-3.5 rounded-[12px] bg-red-50 border border-brand-danger/30 text-brand-danger block',
};

export function renderAuthMessage(text: string, variant: AuthMessageVariant): string {
  return `<div id="auth-message" role="status" aria-live="polite" class="${AUTH_MESSAGE_CLASSES[variant]}">${escapeHtml(text)}</div>`;
}

export function renderInvitePendingCard(message: string): string {
  return `<div
  id="auth-form-container"
  class="relative bg-brand-white border border-brand-line rounded-[24px] sm:rounded-[28px] p-6 sm:p-8 shadow-[8px_8px_0_var(--lime),var(--shadow-lg)] sm:shadow-[14px_14px_0_var(--lime),var(--shadow-lg)] overflow-hidden"
>
  <div
    class="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-brand-violet via-brand-violet to-brand-lime"
    aria-hidden="true"
  ></div>
  <div class="space-y-5">
    <span class="inline-flex items-center gap-2 px-3 py-1 rounded-pill text-xs font-bold bg-amber-50 text-amber-900 border border-amber-300">
      <span class="w-2 h-2 rounded-full bg-amber-500"></span>
      Đang chờ phê duyệt
    </span>
    <div>
      <h2 class="text-2xl sm:text-[1.75rem] font-extrabold text-brand-navy tracking-tight leading-tight">
        Đã ghi nhận kích hoạt tài khoản
      </h2>
      <p class="text-sm text-brand-muted mt-2">
        Quản trị viên sẽ kiểm tra và duyệt tài khoản của bạn trước khi bạn có thể đăng nhập cổng Giảng viên.
      </p>
    </div>
    <div role="status" aria-live="polite" class="${AUTH_MESSAGE_CLASSES.warning}">
      ${escapeHtml(message)}
    </div>
    <a href="/login" class="btn btn--primary w-full">
      <span>Quay về trang đăng nhập</span>
      <span class="arrow text-brand-lime" aria-hidden="true">&rarr;</span>
    </a>
  </div>
</div>`;
}

function getSetCookieValues(from: Headers): string[] {
  const setCookies = typeof from.getSetCookie === 'function' ? from.getSetCookie() : [];
  if (setCookies.length > 0) {
    return setCookies;
  }
  const singleCookie = from.get('set-cookie');
  return singleCookie ? [singleCookie] : [];
}

export function copySetCookies(from: Headers, to: Headers): void {
  for (const cookie of getSetCookieValues(from)) {
    to.append('Set-Cookie', cookie);
  }
}

export function buildCookieHeaderWithSetCookies(existingCookieHeader: string | null, from: Headers): string {
  const cookies = new Map<string, string>();

  if (existingCookieHeader) {
    for (const part of existingCookieHeader.split(';')) {
      const trimmed = part.trim();
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx > 0) {
        cookies.set(trimmed.slice(0, eqIdx).trim(), trimmed.slice(eqIdx + 1).trim());
      }
    }
  }

  for (const headerValue of getSetCookieValues(from)) {
    const pair = headerValue.split(';', 1)[0]?.trim() ?? '';
    const eqIdx = pair.indexOf('=');
    if (eqIdx > 0) {
      cookies.set(pair.slice(0, eqIdx).trim(), pair.slice(eqIdx + 1).trim());
    }
  }

  return Array.from(cookies.entries())
    .map(([name, value]) => `${name}=${value}`)
    .join('; ');
}

export function parseInviteAcceptFormData(
  formData: FormData,
): { ok: true; body: { token: string; name: string; password: string } } | { ok: false; error: string } {
  const getString = (key: string): string => {
    const value = formData.get(key);
    return typeof value === 'string' ? value : '';
  };

  const token = getString('token').trim();
  const name = getString('name').trim();
  const password = getString('password');
  const confirmEntry = formData.get('confirmPassword');

  if (typeof confirmEntry === 'string' && password !== confirmEntry) {
    return { ok: false, error: 'Mật khẩu xác nhận không khớp.' };
  }

  return { ok: true, body: { token, name, password } };
}

function asOptionalString(value: unknown): string | null {
  return typeof value === 'string' ? value : null;
}

export function parseSignInResponsePayload(raw: unknown): {
  message?: string;
  error?: string;
  user: SignedInUserProfile | null;
} {
  if (!raw || typeof raw !== 'object') {
    return { user: null };
  }

  const record = raw as Record<string, unknown>;
  const message = typeof record.message === 'string' ? record.message : undefined;
  const error = typeof record.error === 'string' ? record.error : undefined;

  const rawUser = record.user;
  if (!rawUser || typeof rawUser !== 'object') {
    return { message, error, user: null };
  }

  const userRecord = rawUser as Record<string, unknown>;
  const id = typeof userRecord.id === 'string' ? userRecord.id : '';
  const email = typeof userRecord.email === 'string' ? userRecord.email : '';
  if (!id || !email) {
    return { message, error, user: null };
  }

  return {
    message,
    error,
    user: {
      id,
      email,
      name: asOptionalString(userRecord.name),
      image: asOptionalString(userRecord.image),
      role: asOptionalString(userRecord.role),
      approvalStatus: asOptionalString(userRecord.approvalStatus),
    },
  };
}
