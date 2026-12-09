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

  menuBtn.addEventListener('click', () => {
    const open = navlinks.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('menu-open', open);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  navlinks.addEventListener('click', (e) => {
    const target = e.target as Element | null;
    if (target?.closest('a')) closeMenu();
  });

  if (!document.querySelector('[data-stage]')) {
    const header = document.querySelector<HTMLElement>('.site-header');
    const onScroll = () => header?.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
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
