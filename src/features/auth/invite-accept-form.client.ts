import { bindOnAuthDomReady, readApiPayload, setAuthLoading, showAuthMessage } from './auth-feedback.client';

function setupInviteAcceptForm(): void {
  const container = document.getElementById('auth-form-container');
  const inviteForm = container?.querySelector<HTMLFormElement>('#invite-accept-form');
  if (!container || !inviteForm || inviteForm.dataset.bound === 'true') return;

  inviteForm.dataset.bound = 'true';
  inviteForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!inviteForm.checkValidity()) {
      inviteForm.reportValidity();
      return;
    }

    const formData = new FormData(inviteForm);
    const getStr = (key: string) => {
      const value = formData.get(key);
      return typeof value === 'string' ? value : '';
    };
    const token = getStr('token').trim();
    const name = getStr('name').trim();
    const password = getStr('password');
    const confirmPassword = getStr('confirmPassword');

    if (password !== confirmPassword) {
      showAuthMessage(container, 'Mật khẩu xác nhận không khớp.', 'error');
      return;
    }

    setAuthLoading(container, true);
    void fetch('/api/invites/accept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, name, password }),
    })
      .then(async (res) => {
        const data = await readApiPayload(res);
        if (res.ok) {
          if (data.status === 'pending_approval') {
            showAuthMessage(
              container,
              data.message ||
                'Tài khoản đã được tạo và đang chờ Quản trị viên phê duyệt trước khi đăng nhập.',
              'warning',
            );
            inviteForm.querySelector('#submit-auth-btn')?.setAttribute('disabled', 'true');
          } else {
            showAuthMessage(
              container,
              data.message || 'Kích hoạt thành công! Đang tải phiên đăng nhập...',
              'success',
            );
            window.location.href = '/login';
          }
        } else {
          showAuthMessage(container, data.error || data.message || 'Không thể kích hoạt lời mời.', 'error');
        }
      })
      .catch((err: unknown) => {
        const message = err instanceof Error ? err.message : 'Lỗi kết nối mạng. Vui lòng thử lại.';
        showAuthMessage(container, message, 'error');
      })
      .finally(() => {
        setAuthLoading(container, false);
      });
  });
}

let registered = false;

export function initInviteAcceptForm(): void {
  if (registered) {
    setupInviteAcceptForm();
    return;
  }
  registered = true;
  bindOnAuthDomReady(setupInviteAcceptForm);
}
