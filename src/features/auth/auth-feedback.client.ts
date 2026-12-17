export type AuthMessageVariant = 'success' | 'warning' | 'error';

const MESSAGE_STYLES: Record<AuthMessageVariant, string> = {
  success:
    'text-xs font-semibold p-3.5 rounded-[12px] bg-brand-lime-50 border border-brand-lime-border text-brand-lime-ink block',
  warning:
    'text-xs font-semibold p-3.5 rounded-[12px] bg-amber-50 border border-amber-300 text-amber-900 block',
  error:
    'text-xs font-semibold p-3.5 rounded-[12px] bg-red-50 border border-brand-danger/30 text-brand-danger block',
};

export function showAuthMessage(container: HTMLElement, text: string, variant: AuthMessageVariant): void {
  const msg = container.querySelector<HTMLElement>('#auth-message');
  if (!msg) return;
  msg.className = MESSAGE_STYLES[variant];
  msg.textContent = text;
}

export function setAuthLoading(container: HTMLElement, loading: boolean): void {
  const btn = container.querySelector<HTMLButtonElement>('#submit-auth-btn');
  const spinner = container.querySelector<HTMLElement>('#auth-spinner');
  const arrow = container.querySelector<HTMLElement>('#auth-arrow');
  if (btn && spinner) {
    btn.disabled = loading;
    spinner.classList.toggle('hidden', !loading);
    arrow?.classList.toggle('hidden', loading);
  }
}

export function refreshUserProfile(): void {
  if (window.htmx) {
    void window.htmx.ajax('get', '/partials/user-profile', {
      target: '#user-profile-card',
      swap: 'outerHTML',
    });
  }
}

export async function readApiPayload(
  res: Response,
): Promise<{ message?: string; error?: string; status?: string }> {
  try {
    const raw: unknown = await res.json();
    if (!raw || typeof raw !== 'object') return {};
    const record = raw as Record<string, unknown>;
    return {
      message: typeof record.message === 'string' ? record.message : undefined,
      error: typeof record.error === 'string' ? record.error : undefined,
      status: typeof record.status === 'string' ? record.status : undefined,
    };
  } catch {
    return {};
  }
}

export function bindOnAuthDomReady(initFn: () => void): void {
  const run = () => {
    initFn();
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run, { once: true });
  } else {
    run();
  }
  document.addEventListener('htmx:afterSwap', run);
}
