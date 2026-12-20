import type { FlightTouchContext } from './flight-touch.types';
import { isMenuOpen, isPinchZoomed } from './flight-native';

/** A swipe must travel this far to give a command. */
const SWIPE_PX = 30;
/** The first move decides what the swipe is, once it travelled this far. */
const DECIDE_PX = 6;

/**
 * One finger moving up or down is one command, given when the finger lifts (D-18). Two or more fingers,
 * a sideways move, a pinch-zoomed page, an open menu and a downward swipe at the top (pull to refresh)
 * stay with the browser.
 */
export function bindFlightTouchListeners(ctx: FlightTouchContext): void {
  const { signal } = ctx;
  let x0 = 0;
  let y0 = 0;
  let dir: 1 | -1 | 0 = 0;
  /** The swipe is ours: its moves are cancelled and its end gives a command. */
  let own = false;
  /** Left to the browser until every finger is up. */
  let ignored = false;
  /** The finger is over the header, rail or contact bar: its moves scroll this scene directly (D-24). */
  let direct: HTMLElement | null = null;
  let lastY = 0;
  let serial = 0;

  window.addEventListener(
    'touchstart',
    ctx.guard((ev: TouchEvent) => {
      ctx.markInteractive();
      if (ev.touches.length !== 1) {
        ignored = true;
        own = false;
        return;
      }
      ignored = isMenuOpen() || isPinchZoomed();
      own = false;
      direct = null;
      dir = 0;
      x0 = ev.touches[0].clientX;
      y0 = ev.touches[0].clientY;
      serial = ctx.serial();
    }),
    { passive: true, signal },
  );

  window.addEventListener(
    'touchmove',
    ctx.guard((ev: TouchEvent) => {
      if (ev.touches.length > 1) {
        ignored = true;
        own = false;
      }
      if (ignored) return;
      if (direct) {
        // Nothing would scroll under a fixed bar: the current scene follows the finger.
        const y = ev.touches[0].clientY;
        direct.scrollTop += lastY - y;
        lastY = y;
        if (ev.cancelable) ev.preventDefault();
        return;
      }
      const dx = x0 - ev.touches[0].clientX;
      const dy = y0 - ev.touches[0].clientY;
      if (!dir) {
        if (Math.abs(dy) < DECIDE_PX && Math.abs(dx) < DECIDE_PX) return;
        const target = ev.target as Element | null;
        if (Math.abs(dx) > Math.abs(dy) || target?.closest('[data-free-scroll], input, textarea, select')) {
          ignored = true;
          return;
        }
        dir = dy > 0 ? 1 : -1;
        if (ctx.route(dir) === 'inner') {
          // The scene reads on: the browser scrolls it, with its inertia, and these moves stay uncancelled.
          const scroller = ctx.scroller();
          if (scroller && target && !scroller.contains(target)) {
            direct = scroller;
            lastY = ev.touches[0].clientY;
            direct.scrollTop += dy;
            if (ev.cancelable) ev.preventDefault();
          } else {
            ignored = true;
          }
          return;
        }
        if (dir < 0 && ctx.currentStop() === 0) {
          ignored = true;
          return;
        }
        own = ev.cancelable;
      }
      if (own) ev.preventDefault();
    }),
    { passive: false, signal },
  );

  const finish = (ev: TouchEvent, cancelled: boolean) => {
    if (ev.touches.length > 0) return;
    const give = own && !ignored && !cancelled && dir !== 0 && serial === ctx.serial();
    const dy = y0 - ev.changedTouches[0].clientY;
    own = false;
    ignored = false;
    direct = null;
    const sign = dir;
    dir = 0;
    if (give && Math.abs(dy) > SWIPE_PX && sign !== 0) {
      ctx.dispatch({ kind: sign > 0 ? 'next' : 'previous' });
    }
  };

  window.addEventListener(
    'touchend',
    ctx.guard((ev: TouchEvent) => {
      finish(ev, false);
    }),
    { passive: true, signal },
  );
  window.addEventListener(
    'touchcancel',
    ctx.guard((ev: TouchEvent) => {
      finish(ev, true);
    }),
    { passive: true, signal },
  );
}
