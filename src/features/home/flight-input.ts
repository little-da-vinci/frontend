import { closeMenu } from '@/features/site';
import { commandForKey } from './flight-commands';
import { wheelPixels } from './flight-gesture';
import type { GestureRoute } from './flight-scroll';
import type { FlightInputContext } from './flight-input.types';
import { isMenuOpen, isPinchZoomed, isTyping } from './flight-native';
import { bindFlightTouchListeners } from './flight-touch';

export function findHashTarget(
  sections: HTMLElement[],
  raw: string,
): { id: string; target: HTMLElement; idx: number } | null {
  let id: string;
  try {
    id = decodeURIComponent(raw);
  } catch {
    return null;
  }
  if (!id) return null;
  const target = document.getElementById(id);
  if (!target) return null;
  return { id, target, idx: sections.findIndex((s) => s === target || s.contains(target)) };
}

/** The hash of a link to this same page, or null (D-29). Links to `#main` stay native. */
function samePageHash(a: HTMLAnchorElement): string | null {
  if (a.target && a.target !== '_self') return null;
  if (a.hasAttribute('download')) return null;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return null;
  if (url.hash === '#main') return null;
  return url.hash.slice(1);
}

/**
 * Every way to move the homepage ends here as a command (ADR-0001). Nothing below moves the page.
 */
export function bindFlightInputListeners(ctx: FlightInputContext): void {
  const { signal, sections } = ctx;

  /** Where the gesture going on was sent when it started (D-24). */
  let route: GestureRoute = 'command';
  window.addEventListener(
    'wheel',
    ctx.guard((ev: WheelEvent) => {
      if (ev.ctrlKey || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;
      if (isMenuOpen() || isPinchZoomed()) return;
      const target = ev.target as Element | null;
      if (target?.closest('[data-free-scroll]')) return;
      ctx.markInteractive();
      const dir = ctx.wheel.feed({
        time: performance.now(),
        deltaY: ev.deltaY,
        deltaMode: ev.deltaMode,
        pageSize: window.innerHeight,
      });
      if (ev.deltaY === 0) return;
      if (ctx.wheel.started()) route = ctx.route(ev.deltaY > 0 ? 1 : -1);
      if (route === 'inner' && !ctx.busy()) {
        // Inside the scroller the browser scrolls it, inertia included, and never passes the end on. Over the
        // header, the rail or the contact bar nothing would scroll: the current scene does.
        const scroller = ctx.scroller();
        if (scroller && !scroller.contains(target)) {
          if (ev.cancelable) ev.preventDefault();
          scroller.scrollTop += wheelPixels(ev.deltaY, ev.deltaMode, window.innerHeight);
        }
        return;
      }
      if (ev.cancelable) ev.preventDefault();
      if (dir) ctx.dispatch({ kind: dir > 0 ? 'next' : 'previous' });
    }),
    { passive: false, signal },
  );

  window.addEventListener(
    'keydown',
    ctx.guard((ev: KeyboardEvent) => {
      if (ev.defaultPrevented) return;
      const active = document.activeElement;
      const command = commandForKey(ev, {
        typing: isTyping(active),
        menuOpen: isMenuOpen(),
        onButton: Boolean(active?.matches('button, summary')),
      });
      if (!command) return;
      ev.preventDefault();
      // A held key would fly through the whole page.
      if (ev.repeat) return;
      ctx.markInteractive();
      ctx.dispatch(command);
    }),
    { signal },
  );

  bindFlightTouchListeners({
    signal,
    guard: ctx.guard,
    dispatch: ctx.dispatch,
    currentStop: ctx.currentStop,
    serial: ctx.serial,
    markInteractive: ctx.markInteractive,
    route: ctx.route,
    scroller: ctx.scroller,
  });

  document.addEventListener(
    'click',
    ctx.guard((ev: MouseEvent) => {
      if (ev.defaultPrevented || ev.button !== 0 || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) {
        return;
      }
      const targetEl = ev.target as Element | null;
      if (targetEl?.closest('[data-next]')) {
        ev.preventDefault();
        ctx.dispatch({ kind: 'next', focus: true });
        return;
      }
      const a = targetEl?.closest<HTMLAnchorElement>('a[href]');
      if (!a) return;
      const hash = samePageHash(a);
      if (!hash) return;
      const found = findHashTarget(sections, hash);
      if (!found) return;
      closeMenu();
      if (found.idx === -1) {
        if (!found.target.closest('.site-footer')) return;
        ev.preventDefault();
        // Merged, never overwritten: `history.state` also keeps the stop (D-26).
        history.replaceState(history.state, '', `#${found.id}`);
        ctx.dispatch({ kind: 'last' });
        return;
      }
      ev.preventDefault();
      history.replaceState(history.state, '', `#${found.id}`);
      // A target inside a stage is also scrolled to in its scene (D-29).
      const inside = found.target === sections[found.idx] ? undefined : found.id;
      ctx.dispatch({ kind: 'goto', stop: found.idx, focus: true, reveal: inside });
    }),
    { signal },
  );

  // Opening the menu empties the slot (D-16).
  if ('MutationObserver' in window) {
    let open = isMenuOpen();
    const observer = new MutationObserver(
      ctx.guard(() => {
        const now = isMenuOpen();
        if (now && !open) ctx.clearPending();
        open = now;
      }),
    );
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    signal.addEventListener('abort', () => {
      observer.disconnect();
    });
  }
}
