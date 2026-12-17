declare global {
  interface Window {
    LDV?: {
      closeMenu: () => void;
    };
  }
}

export function closeMenu(): void {
  const menuBtn = document.getElementById('menuBtn');
  const navlinks = document.getElementById('navlinks');
  if (!menuBtn || !navlinks) return;
  navlinks.classList.remove('open');
  menuBtn.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('menu-open');
}

export function initHeaderMenu(): void {
  const menuBtn = document.getElementById('menuBtn');
  const navlinks = document.getElementById('navlinks');
  if (!menuBtn || !navlinks || menuBtn.dataset.bound === 'true') return;
  menuBtn.dataset.bound = 'true';

  const header = document.querySelector<HTMLElement>('.site-header');

  menuBtn.addEventListener('click', () => {
    const open = navlinks.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
    if (open) header?.classList.remove('is-hidden');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  navlinks.addEventListener('click', (e) => {
    const target = e.target as Element | null;
    if (target?.closest('a')) closeMenu();
  });

  header?.addEventListener('focusin', () => {
    header.classList.remove('is-hidden');
  });

  let lastY = Math.max(0, window.scrollY);
  let raf = 0;
  const updateHeader = () => {
    raf = 0;
    if (!header) return;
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
