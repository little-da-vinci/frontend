import {
  bindOnAdminPanelReady,
  copyAdminText,
  readAdminPayload,
  refreshAdminPanel,
  showAdminToast,
} from '@/features/users/admin-panel.client';

const LAST_INVITE_URL_KEY = 'ldv_last_invite_url';

function setupInviteCreator(panel: HTMLElement): void {
  const inviteForm = panel.querySelector<HTMLFormElement>('#create-invite-form');
  const generatedBox = panel.querySelector<HTMLElement>('#generated-invite-box');
  const generatedUrlInput = panel.querySelector<HTMLInputElement>('#generated-invite-url');
  const copyGeneratedBtn = panel.querySelector<HTMLButtonElement>('#copy-generated-link-btn');

  if (copyGeneratedBtn && generatedUrlInput && copyGeneratedBtn.dataset.bound !== 'true') {
    copyGeneratedBtn.dataset.bound = 'true';
    copyGeneratedBtn.addEventListener('click', () => {
      void copyAdminText(generatedUrlInput.value, copyGeneratedBtn);
    });
  }

  const lastUrl = sessionStorage.getItem(LAST_INVITE_URL_KEY);
  if (lastUrl && generatedBox && generatedUrlInput) {
    generatedUrlInput.value = lastUrl;
    generatedBox.classList.remove('hidden');
    sessionStorage.removeItem(LAST_INVITE_URL_KEY);
  }

  if (!inviteForm || inviteForm.dataset.bound === 'true') return;
  inviteForm.dataset.bound = 'true';

  inviteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!inviteForm.checkValidity()) {
      inviteForm.reportValidity();
      return;
    }

    const btn = panel.querySelector<HTMLButtonElement>('#create-invite-btn');
    if (btn) btn.disabled = true;

    const formData = new FormData(inviteForm);
    const getStr = (key: string) => {
      const value = formData.get(key);
      return typeof value === 'string' ? value : '';
    };
    const payload = {
      email: getStr('email').trim(),
      name: getStr('name').trim(),
      role: getStr('role') || 'teacher',
      note: getStr('note').trim(),
      requiresApproval: formData.get('requiresApproval') === 'on',
    };

    void fetch('/api/admin/invites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
      .then(async (res) => {
        const data = await readAdminPayload(res);
        if (res.ok) {
          if (generatedBox && generatedUrlInput && data.inviteUrl) {
            generatedUrlInput.value = data.inviteUrl;
            generatedBox.classList.remove('hidden');
          }
          showAdminToast(`Đã tạo lời mời cho ${payload.email}.`);
          inviteForm.reset();
          if (window.htmx) {
            if (data.inviteUrl) {
              sessionStorage.setItem(LAST_INVITE_URL_KEY, data.inviteUrl);
            }
            refreshAdminPanel();
          }
        } else {
          showAdminToast(data.error || 'Không thể tạo lời mời.', true);
        }
      })
      .catch((err: unknown) => {
        showAdminToast(err instanceof Error ? err.message : 'Lỗi kết nối mạng.', true);
      })
      .finally(() => {
        if (btn) btn.disabled = false;
      });
  });
}

export const initInviteCreator = bindOnAdminPanelReady(setupInviteCreator);
