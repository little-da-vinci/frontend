export function getAdminPanel(): HTMLElement | null {
  return document.getElementById('admin-users-panel');
}

export function showAdminToast(text: string, isError = false): void {
  const toast = getAdminPanel()?.querySelector<HTMLElement>('#admin-toast');
  if (!toast) return;
  toast.className = isError
    ? 'text-xs sm:text-sm font-semibold p-3.5 rounded-[14px] bg-red-50 border border-brand-danger/30 text-brand-danger block'
    : 'text-xs sm:text-sm font-semibold p-3.5 rounded-[14px] bg-brand-lime-50 border border-brand-lime-border text-brand-lime-ink block';
  toast.textContent = text;
}

export function refreshAdminPanel(): void {
  if (window.htmx) {
    void window.htmx.ajax('get', '/partials/admin-users-panel', {
      target: '#admin-users-panel',
      swap: 'outerHTML',
    });
  } else {
    window.location.reload();
  }
}

export async function copyAdminText(value: string, btn?: HTMLButtonElement): Promise<void> {
  try {
    await navigator.clipboard.writeText(value);
    if (btn) {
      const orig = btn.textContent;
      btn.textContent = 'Đã sao chép!';
      window.setTimeout(() => {
        btn.textContent = orig;
      }, 1800);
    }
    showAdminToast('Đã sao chép liên kết mời vào clipboard.');
  } catch {
    showAdminToast('Không thể tự động sao chép, hãy copy thủ công từ ô liên kết.', true);
  }
}

export async function readAdminPayload(res: Response): Promise<{ error?: string; inviteUrl?: string }> {
  try {
    const raw: unknown = await res.json();
    if (!raw || typeof raw !== 'object') return {};
    const record = raw as Record<string, unknown>;
    return {
      error: typeof record.error === 'string' ? record.error : undefined,
      inviteUrl: typeof record.inviteUrl === 'string' ? record.inviteUrl : undefined,
    };
  } catch {
    return {};
  }
}

export function bindOnAdminPanelReady(setupFn: (panel: HTMLElement) => void): () => void {
  let registered = false;
  return () => {
    const run = () => {
      const panel = getAdminPanel();
      if (panel) setupFn(panel);
    };
    run();
    if (registered) return;
    registered = true;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', run, { once: true });
    }
    document.addEventListener('htmx:afterSwap', run);
  };
}
