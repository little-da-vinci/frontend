import {
  bindOnAuthDomReady,
  readApiPayload,
  refreshUserProfile,
  setAuthLoading,
  showAuthMessage,
} from './auth-feedback.client';

function setupSignInForm(): void {
  const container = document.getElementById('auth-form-container');
  const signInForm = container?.querySelector<HTMLFormElement>('#auth-email-form');
  if (!container || !signInForm || signInForm.dataset.bound === 'true') return;

  signInForm.dataset.bound = 'true';
  signInForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!signInForm.checkValidity()) {
      signInForm.reportValidity();
      return;
    }

    const formData = new FormData(signInForm);
    const emailEntry = formData.get('email');
    const passwordEntry = formData.get('password');
    const email = typeof emailEntry === 'string' ? emailEntry.trim() : '';
    const password = typeof passwordEntry === 'string' ? passwordEntry : '';

    setAuthLoading(container, true);
    void fetch('/api/auth/sign-in/email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
      .then(async (res) => {
        const data = await readApiPayload(res);
        if (res.ok) {
          showAuthMessage(container, 'Đăng nhập thành công! Đang cập nhật trạng thái phiên...', 'success');
          refreshUserProfile();
        } else {
          showAuthMessage(
            container,
            data.message ||
              data.error ||
              'Không thể đăng nhập. Hãy kiểm tra email/mật khẩu hoặc trạng thái phê duyệt.',
            'error',
          );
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

export function initSignInForm(): void {
  if (registered) {
    setupSignInForm();
    return;
  }
  registered = true;
  bindOnAuthDomReady(setupSignInForm);
}
