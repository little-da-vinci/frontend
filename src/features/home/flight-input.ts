import { closeMenu } from '@/features/site';
import { currentIndex } from './flight-math';
import { bindFlightTouchListeners } from './flight-touch';
import type { FlightGeometry, GoToOptions } from './flight-types';

export interface FlightInputContext {
  sections: HTMLElement[];
  signal: AbortSignal;
  getGeometry: () => FlightGeometry;
  reduce: () => boolean;
  isLocked: () => boolean;
  markInteractive: () => void;
  setBusyUntil: (value: number) => void;
  goTo: (i: number, opts?: GoToOptions) => void;
}

export function findHashTarget(
  sections: HTMLElement[],
  raw: string,
): { id: string; target: HTMLElement; idx: number } | null {
  const id = decodeURIComponent(raw);
  if (!id) return null;
  const target = document.getElementById(id);
  if (!target) return null;
  return { id, target, idx: sections.findIndex((s) => s === target || s.contains(target)) };
}

function canScrollInside(ctx: FlightInputContext, i: number, dir: number): boolean {
  const r = ctx.sections[i].getBoundingClientRect();
  if (dir > 0) return r.bottom > window.innerHeight + 2;
  return window.scrollY > ctx.getGeometry().tops[i] + 2;
}

function isTyping(el: Element | null): boolean {
  return Boolean(
    el && ((el as HTMLElement).isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)),
  );
}

function stepStage(ctx: FlightInputContext, dir: number, ev?: KeyboardEvent): boolean {
  if (ctx.isLocked()) {
    ev?.preventDefault();
    return true;
  }
  const G = ctx.getGeometry();
  const i = currentIndex(G, window.scrollY);
  const last = ctx.sections.length - 1;
  if (dir > 0 && i === last) return false;
  if (dir < 0 && i === last && window.scrollY > G.tops[last] + 2) return false;
  if (canScrollInside(ctx, i, dir)) return false;
  ev?.preventDefault();
  ctx.markInteractive();
  ctx.goTo(i + dir);
  return true;
}

export function bindFlightInputListeners(ctx: FlightInputContext): void {
  const { signal, sections } = ctx;
  const last = sections.length - 1;
  let lastWheelT = 0;
  let lastMag = 0;

  window.addEventListener(
    'wheel',
    (ev) => {
      if (ev.ctrlKey || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;
      const evTarget = ev.target as Element | null;
      if (evTarget?.closest('[data-free-scroll]')) return;
      const now = performance.now();
      const mag = Math.abs(ev.deltaY);
      const newGesture = now - lastWheelT > 160 || mag > lastMag * 1.6 + 6;
      lastWheelT = now;
      lastMag = mag;
      if (ctx.isLocked()) {
        if (ev.cancelable) ev.preventDefault();
        return;
      }
      if (mag < 2) return;
      ctx.markInteractive();
      const dir = ev.deltaY > 0 ? 1 : -1;
      const G = ctx.getGeometry();
      const i = currentIndex(G, window.scrollY);
      const inside =
        (dir > 0 && i === last) ||
        (dir < 0 && i === last && window.scrollY > G.tops[last] + 2) ||
        canScrollInside(ctx, i, dir);
      if (inside) return;
      ev.preventDefault();
      if (newGesture) ctx.goTo(i + dir);
    },
    { passive: false, signal },
  );

  window.addEventListener(
    'keydown',
    (ev) => {
      if (ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey || isTyping(document.activeElement)) {
        return;
      }
      const k = ev.key;
      if (k === 'PageDown' || (k === ' ' && !ev.shiftKey) || k === 'ArrowDown') {
        if (k === ' ' && document.activeElement?.matches('button, a, summary')) return;
        stepStage(ctx, 1, ev);
      } else if (k === 'PageUp' || (k === ' ' && ev.shiftKey) || k === 'ArrowUp') {
        stepStage(ctx, -1, ev);
      }
    },
    { signal },
  );

  bindFlightTouchListeners({
    sections,
    signal,
    getGeometry: ctx.getGeometry,
    isLocked: ctx.isLocked,
    markInteractive: ctx.markInteractive,
    canScrollInside: (i, dir) => canScrollInside(ctx, i, dir),
    goTo: ctx.goTo,
  });

  document.addEventListener(
    'click',
    (ev) => {
      const targetEl = ev.target as Element | null;
      if (targetEl?.closest('[data-next]')) {
        ev.preventDefault();
        if (!ctx.isLocked()) ctx.goTo(currentIndex(ctx.getGeometry(), window.scrollY) + 1, { focus: true });
        return;
      }
      const a = targetEl?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const found = findHashTarget(sections, (a.getAttribute('href') || '').slice(1));
      if (!found) return;
      closeMenu();
      if (found.idx === -1) return;
      ev.preventDefault();
      if (ctx.isLocked()) return;
      history.replaceState(null, '', `#${found.id}`);
      if (sections[found.idx] === found.target) {
        ctx.goTo(found.idx, { focus: true });
      } else {
        ctx.markInteractive();
        ctx.setBusyUntil(performance.now() + 850);
        found.target.scrollIntoView({ behavior: ctx.reduce() ? 'auto' : 'smooth', block: 'start' });
      }
    },
    { signal },
  );
}
