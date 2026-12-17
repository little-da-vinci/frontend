import {
  bindOnAdminPanelReady,
  copyAdminText,
  readAdminPayload,
  refreshAdminPanel,
  showAdminToast,
} from '@/features/users/admin-panel.client';

function setupInviteList(panel: HTMLElement): void {
  panel.querySelectorAll<HTMLButtonElement>('[data-copy-link]').forEach((btn) => {
    if (btn.dataset.bound === 'true') return;
    btn.dataset.bound = 'true';
    btn.addEventListener('click', () => {
      const url = btn.getAttribute('data-copy-link') || '';
      if (url) void copyAdminText(url, btn);
    });
  });

  panel.querySelectorAll<HTMLButtonElement>('[data-revoke-invite]').forEach((btn) => {
    if (btn.dataset.bound === 'true') return;
    btn.dataset.bound = 'true';
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-revoke-invite');
      if (!id) return;
      btn.disabled = true;
      void fetch(`/api/admin/invites/${encodeURIComponent(id)}`, { method: 'DELETE' })
        .then(async (res) => {
          const data = await readAdminPayload(res);
          if (res.ok) {
            refreshAdminPanel();
          } else {
            showAdminToast(data.error || 'Không thể thu hồi lời mời.', true);
          }
        })
        .catch(() => {
          showAdminToast('Lỗi kết nối mạng.', true);
        })
        .finally(() => {
          btn.disabled = false;
        });
    });
  });
}

export const initInviteList = bindOnAdminPanelReady(setupInviteList);
