import { bindOnAuthDomReady } from './auth-feedback.client';

function setupPasswordToggle(): void {
  const container = document.getElementById('auth-form-container');
  if (!container) return;

  const passwordInput = container.querySelector<HTMLInputElement>('#auth-password');
  const toggleBtn = container.querySelector<HTMLButtonElement>('#toggle-password-btn');
  const eyeOpen = container.querySelector<HTMLElement>('#eye-open-icon');
  const eyeClosed = container.querySelector<HTMLElement>('#eye-closed-icon');
  if (!toggleBtn || !passwordInput || toggleBtn.dataset.bound === 'true') return;

  toggleBtn.dataset.bound = 'true';
  toggleBtn.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    toggleBtn.setAttribute('aria-pressed', String(isPassword));
    toggleBtn.setAttribute('aria-label', isPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
    eyeOpen?.classList.toggle('hidden', isPassword);
    eyeClosed?.classList.toggle('hidden', !isPassword);
  });
}

let registered = false;

export function initPasswordToggle(): void {
  if (registered) {
    setupPasswordToggle();
    return;
  }
  registered = true;
  bindOnAuthDomReady(setupPasswordToggle);
}
