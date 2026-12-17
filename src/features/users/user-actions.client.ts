import {
  bindOnAdminPanelReady,
  readAdminPayload,
  refreshAdminPanel,
  showAdminToast,
} from './admin-panel.client';

function setupUserActions(panel: HTMLElement): void {
  panel.querySelectorAll<HTMLButtonElement>('[data-user-action]').forEach((btn) => {
    if (btn.dataset.bound === 'true') return;
    btn.dataset.bound = 'true';
    btn.addEventListener('click', () => {
      const userId = btn.getAttribute('data-user-id');
      const action = btn.getAttribute('data-user-action');
      if (!userId || !action) return;
      btn.disabled = true;
      void fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
        .then(async (res) => {
          const data = await readAdminPayload(res);
          if (res.ok) {
            refreshAdminPanel();
          } else {
            showAdminToast(data.error || 'Không thể cập nhật trạng thái tài khoản.', true);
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

  panel.querySelectorAll('[data-role-select]').forEach((sel) => {
    if (!(sel instanceof HTMLSelectElement) || sel.dataset.bound === 'true') return;
    sel.dataset.bound = 'true';
    sel.addEventListener('change', () => {
      const userId = sel.getAttribute('data-role-select');
      if (!userId) return;
      sel.disabled = true;
      void fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'set_role', role: sel.value }),
      })
        .then(async (res) => {
          const data = await readAdminPayload(res);
          if (res.ok) {
            showAdminToast('Đã cập nhật vai trò nhân sự.');
          } else {
            showAdminToast(data.error || 'Không thể đổi vai trò.', true);
            refreshAdminPanel();
          }
        })
        .catch(() => {
          showAdminToast('Lỗi kết nối mạng.', true);
        })
        .finally(() => {
          sel.disabled = false;
        });
    });
  });

  panel.querySelectorAll<HTMLButtonElement>('[data-delete-user]').forEach((btn) => {
    if (btn.dataset.bound === 'true') return;
    btn.dataset.bound = 'true';
    btn.addEventListener('click', () => {
      const userId = btn.getAttribute('data-delete-user');
      const email = btn.getAttribute('data-user-email') || '';
      if (!userId) return;
      if (!window.confirm(`Xóa vĩnh viễn tài khoản ${email}?`)) return;
      btn.disabled = true;
      void fetch(`/api/admin/users/${encodeURIComponent(userId)}`, { method: 'DELETE' })
        .then(async (res) => {
          const data = await readAdminPayload(res);
          if (res.ok) {
            refreshAdminPanel();
          } else {
            showAdminToast(data.error || 'Không thể xóa tài khoản.', true);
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

export const initUserActions = bindOnAdminPanelReady(setupUserActions);
