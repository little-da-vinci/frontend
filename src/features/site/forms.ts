const PHONE = /^(0|\+?84)(3|5|7|8|9)\d{8}$/;

type FormField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function validateForm(form: HTMLFormElement): FormField | null {
  let firstBad: FormField | null = null;
  for (const el of form.querySelectorAll('[required], [data-phone]')) {
    if (!(
      el instanceof HTMLInputElement ||
      el instanceof HTMLSelectElement ||
      el instanceof HTMLTextAreaElement
    )) {
      continue;
    }
    const err = form.querySelector<HTMLElement>(`#${CSS.escape(el.id)}-err`);
    let msg = '';
    const v = (el.value || '').trim();

    if (el instanceof HTMLInputElement && el.type === 'checkbox') {
      if (el.required && !el.checked) msg = 'Vui lòng đồng ý để chúng tôi liên hệ lại.';
    } else if (el.required && !v) {
      msg = 'Vui lòng điền thông tin này.';
    } else if (el.dataset.phone !== undefined && v && !PHONE.test(v.replace(/[\s.-]/g, ''))) {
      msg = 'Số điện thoại chưa đúng, ví dụ: 0337 399 579.';
    } else if (el instanceof HTMLInputElement && el.type === 'email' && v && !/^\S+@\S+\.\S+$/.test(v)) {
      msg = 'Email chưa đúng định dạng.';
    }

    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (err) err.textContent = msg;
    if (msg && !firstBad) firstBad = el;
  }

  return firstBad;
}

export function initForms(): void {
  const params = new URLSearchParams(location.search);

  document.querySelectorAll('select[data-param]').forEach((sel) => {
    if (!(sel instanceof HTMLSelectElement)) return;
    const key = sel.dataset.param;
    if (!key) return;
    const value = params.get(key);
    if (value && sel.querySelector(`option[value="${CSS.escape(value)}"]`)) {
      sel.value = value;
    }
  });

  document.querySelectorAll<HTMLFormElement>('form[data-form]').forEach((form) => {
    if (form.dataset.formInit === 'true') return;
    form.dataset.formInit = 'true';
    form.setAttribute('novalidate', '');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = validateForm(form);
      if (bad) {
        bad.focus();
        return;
      }

      const ok = form.parentElement?.querySelector<HTMLElement>('.form__success');
      if (ok) {
        form.hidden = true;
        ok.hidden = false;
        const parentInput = form.querySelector<HTMLInputElement>('[name="parent"]');
        const slot = ok.querySelector<HTMLElement>('[data-name]');
        const name = parentInput?.value.trim();
        if (slot && name) slot.textContent = name;
        ok.setAttribute('tabindex', '-1');
        ok.focus();
      }
    });

    form.addEventListener('input', (e) => {
      const target = e.target as Element | null;
      if (target?.getAttribute('aria-invalid') === 'true') {
        validateForm(form);
      }
    });
  });
}
