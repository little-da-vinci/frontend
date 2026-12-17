declare global {
  interface Window {
    LDV?: {
      closeMenu: () => void;
    };
  }
}

export function closeMenu(): void {
  window.dispatchEvent(new CustomEvent('ldv:close-menu'));
  document.getElementById('navlinks')?.classList.remove('open');
  document.getElementById('menuBtn')?.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('menu-open');
}

export function initHeaderMenu(): void {
  const header = document.querySelector<HTMLElement>('.site-header');
  if (!header || header.dataset.scrollBound === 'true') return;
  header.dataset.scrollBound = 'true';

  let lastY = Math.max(0, window.scrollY);
  let raf = 0;
  const updateHeader = () => {
    raf = 0;
    const y = Math.max(0, window.scrollY);
    const dy = y - lastY;
    lastY = y;
    header.classList.toggle('is-scrolled', y > 8);
    if (y <= 16 || document.body.classList.contains('menu-open')) {
      header.classList.remove('is-hidden');
    } else if (dy > 6 && y > 64) {
      header.classList.add('is-hidden');
    } else if (dy < -6) {
      header.classList.remove('is-hidden');
    }
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!raf) raf = requestAnimationFrame(updateHeader);
    },
    { passive: true },
  );
  updateHeader();
}

export function initFooterYear(): void {
  const year = String(new Date().getFullYear());
  document.querySelectorAll<HTMLElement>('[data-year]').forEach((el) => {
    el.textContent = year;
  });
}

export function initSiteUI(): void {
  window.LDV = { closeMenu };
  initHeaderMenu();
  initFooterYear();
}
