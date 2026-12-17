import { currentIndex } from './flight-math';
import type { FlightGeometry, GoToOptions } from './flight-types';

export interface FlightTouchContext {
  sections: HTMLElement[];
  signal: AbortSignal;
  getGeometry: () => FlightGeometry;
  isLocked: () => boolean;
  markInteractive: () => void;
  canScrollInside: (i: number, dir: number) => boolean;
  goTo: (i: number, opts?: GoToOptions) => void;
}

export function bindFlightTouchListeners(ctx: FlightTouchContext): void {
  const { signal, sections } = ctx;
  const last = sections.length - 1;
  let tx: number | null = null;
  let ty: number | null = null;
  let tDir = 0;
  let tOwn = false;
  let tLocked = false;

  window.addEventListener(
    'touchstart',
    (ev) => {
      ctx.markInteractive();
      if (ev.touches.length !== 1) {
        ty = null;
        tLocked = false;
        return;
      }
      tLocked = ctx.isLocked();
      if (tLocked) {
        ty = null;
        tOwn = false;
        tDir = 0;
        return;
      }
      tx = ev.touches[0].clientX;
      ty = ev.touches[0].clientY;
      tDir = 0;
      tOwn = false;
    },
    { passive: true, signal },
  );

  window.addEventListener(
    'touchmove',
    (ev) => {
      if (tLocked || ctx.isLocked()) {
        if (ev.cancelable) ev.preventDefault();
        return;
      }
      if (ty == null || tx == null) return;
      const dx = tx - ev.touches[0].clientX;
      const dy = ty - ev.touches[0].clientY;
      if (!tDir) {
        if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
        if (Math.abs(dx) > Math.abs(dy)) {
          ty = null;
          return;
        }
        const evTarget = ev.target as Element | null;
        if (
          document.body.classList.contains('menu-open') ||
          evTarget?.closest('[data-free-scroll], input, textarea, select')
        ) {
          ty = null;
          return;
        }
        tDir = dy > 0 ? 1 : -1;
        const G = ctx.getGeometry();
        const i = currentIndex(G, window.scrollY);
        const native =
          (tDir > 0 && i === last) ||
          (tDir < 0 && i === 0) ||
          (tDir < 0 && i === last && window.scrollY > G.tops[last] + 2) ||
          ctx.canScrollInside(i, tDir);
        tOwn = !native && ev.cancelable;
      }
      if (tOwn) ev.preventDefault();
    },
    { passive: false, signal },
  );

  window.addEventListener(
    'touchend',
    (ev) => {
      if (!tLocked && !ctx.isLocked() && tOwn && ty != null) {
        const dy = ty - ev.changedTouches[0].clientY;
        if (Math.abs(dy) > 30) ctx.goTo(currentIndex(ctx.getGeometry(), window.scrollY) + tDir);
      }
      ty = null;
      tOwn = false;
      tDir = 0;
      tLocked = false;
    },
    { passive: true, signal },
  );
}
