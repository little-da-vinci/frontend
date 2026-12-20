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

  const phone = window.matchMedia('(max-width: 767px)');
  const lastOf = new WeakMap<object, number>();
  let raf = 0;
  let pending: EventTarget | null = null;

  // One rule for every scroller: the page, or a stage that scrolls inside the locked page (D-23).
  const apply = (y: number, last: number, hides: boolean) => {
    const dy = y - last;
    if (y <= 16 || document.body.classList.contains('menu-open')) {
      header.classList.remove('is-hidden');
    } else if (!hides) {
      header.classList.remove('is-hidden');
    } else if (dy > 6 && y > 64) {
      header.classList.add('is-hidden');
    } else if (dy < -6) {
      header.classList.remove('is-hidden');
    }
  };

  const updateHeader = () => {
    raf = 0;
    const target = pending;
    pending = null;
    const locked = document.documentElement.classList.contains('scroll-locked');
    if (target instanceof HTMLElement && target.hasAttribute('data-scroll-root')) {
      const y = Math.max(0, target.scrollTop);
      const last = lastOf.get(target) ?? 0;
      lastOf.set(target, y);
      header.classList.toggle('is-scrolled', y > 8 || window.scrollY > 8);
      apply(y, last, phone.matches);
      return;
    }
    const y = Math.max(0, window.scrollY);
    const last = lastOf.get(window) ?? y;
    lastOf.set(window, y);
    header.classList.toggle('is-scrolled', y > 8);
    // A flight moves the locked page by itself: the header never hides because of it.
    apply(y, last, !locked);
  };

  // `scroll` does not bubble: the capture phase hears the stages too.
  document.addEventListener(
    'scroll',
    (event) => {
      pending = event.target;
      if (!raf) raf = requestAnimationFrame(updateHeader);
    },
    { passive: true, capture: true },
  );
  lastOf.set(window, Math.max(0, window.scrollY));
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
