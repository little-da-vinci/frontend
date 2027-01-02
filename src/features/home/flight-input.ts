import { closeMenu } from '@/features/site';
import { commandForKey, samePageHashOf, stopFor } from './flight-commands';
import { createWheelGesture, wheelPixels } from './flight-gesture';
import type { FlightInputContext } from './flight-input.types';
import { currentIndex } from './flight-math';
import { isMenuOpen, isPinchZoomed, isTyping } from './flight-native';
import { atEdge, keyStepTarget, routeGesture, type GestureRoute, type ScrollBox } from './flight-scroll';
import { bindFlightTouchListeners } from './flight-touch';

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

function sceneBox(section: HTMLElement | undefined): { el: HTMLElement; box: ScrollBox } | null {
  const el = section?.closest<HTMLElement>('.scene') ?? null;
  if (!el) return null;
  return { el, box: { top: el.scrollTop, height: el.scrollHeight, client: el.clientHeight } };
}

function visibleHeight(el: HTMLElement): number {
  const style = getComputedStyle(el);
  const pad = (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0);
  return Math.max(0, el.clientHeight - pad);
}

function canScrollInside(ctx: FlightInputContext, i: number, dir: 1 | -1): boolean {
  const scene = sceneBox(ctx.sections[i]);
  if (scene) return !atEdge(scene.box, dir);
  const r = ctx.sections[i].getBoundingClientRect();
  if (dir > 0) return r.bottom > window.innerHeight + 2;
  return window.scrollY > ctx.getGeometry().tops[i] + 2;
}

export function bindFlightInputListeners(ctx: FlightInputContext): void {
  const { signal, sections } = ctx;
  const last = sections.length - 1;
  const wheel = createWheelGesture();
  let wheelRoute: GestureRoute = 'command';

  const scrollFooter = (dir: 1 | -1): boolean => {
    const G = ctx.getGeometry();
    const i = currentIndex(G, window.scrollY);
    const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (dir > 0 && i === last && maxY > G.tops[last] + 2 && window.scrollY < maxY - 2) {
      window.scrollTo({ top: maxY, behavior: ctx.reduce() ? 'auto' : 'smooth' });
      return true;
    }
    if (dir < 0 && i === last && window.scrollY > G.tops[last] + 2) {
      window.scrollTo({ top: Math.min(G.tops[last], maxY), behavior: ctx.reduce() ? 'auto' : 'smooth' });
      return true;
    }
    return false;
  };

  window.addEventListener(
    'wheel',
    (ev) => {
      if (ev.ctrlKey || Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) return;
      if (isMenuOpen() || isPinchZoomed()) return;
      const evTarget = ev.target as Element | null;
      if (evTarget?.closest('[data-free-scroll]')) return;

      const px = wheelPixels(ev.deltaY, ev.deltaMode, window.innerHeight);
      if (Math.abs(px) < 1) return;

      const cmdDir = wheel.feed({
        time: ev.timeStamp,
        deltaY: ev.deltaY,
        deltaMode: ev.deltaMode,
        pageSize: window.innerHeight,
      });

      const G = ctx.getGeometry();
      const i = currentIndex(G, window.scrollY);
      const scene = sceneBox(sections[i]);
      const rawDir: 1 | -1 = px > 0 ? 1 : -1;

      if (wheel.started()) {
        const atFooter =
          (rawDir > 0 && i === last) || (rawDir < 0 && i === last && window.scrollY > G.tops[last] + 2);
        wheelRoute = atFooter ? 'command' : routeGesture(scene?.box ?? null, rawDir, ctx.isLocked());
      }

      if (ctx.isLocked()) {
        if (ev.cancelable) ev.preventDefault();
        return;
      }

      ctx.markInteractive();

      if (wheelRoute === 'inner' && scene) {
        if (!evTarget || !scene.el.contains(evTarget)) {
          if (ev.cancelable) ev.preventDefault();
          scene.el.scrollTop += px;
        }
        return;
      }

      if (ev.cancelable) ev.preventDefault();
      if (cmdDir !== 0) {
        if (!scrollFooter(cmdDir)) ctx.goTo(i + cmdDir);
      }
    },
    { passive: false, signal },
  );

  window.addEventListener(
    'keydown',
    (ev) => {
      if (ev.defaultPrevented) return;
      const command = commandForKey(ev, {
        typing: isTyping(document.activeElement),
        menuOpen: isMenuOpen(),
        onButton: Boolean(document.activeElement?.matches('button, a, summary')),
      });
      if (!command) return;

      ev.preventDefault();
      if (ev.repeat || ctx.isLocked()) return;

      ctx.markInteractive();
      const G = ctx.getGeometry();
      const i = currentIndex(G, window.scrollY);

      if (command.kind === 'next' || command.kind === 'previous') {
        const dir: 1 | -1 = command.kind === 'next' ? 1 : -1;
        if (scrollFooter(dir)) return;
        const scene = sceneBox(sections[i]);
        if (scene && !atEdge(scene.box, dir)) {
          scene.el.scrollTo({
            top: keyStepTarget(scene.box, dir, visibleHeight(scene.el)),
            behavior: ctx.reduce() ? 'auto' : 'smooth',
          });
          return;
        }
      }

      const to = stopFor(i, command, sections.length);
      if (to !== i) ctx.goTo(to);
    },
    { signal },
  );

  bindFlightTouchListeners({
    sections,
    signal,
    getGeometry: ctx.getGeometry,
    isLocked: ctx.isLocked,
    markInteractive: ctx.markInteractive,
    canScrollInside: (i, dir) => canScrollInside(ctx, i, dir > 0 ? 1 : -1),
    goTo: ctx.goTo,
    scrollFooter,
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
      const a = targetEl?.closest<HTMLAnchorElement>('a[href]');
      if (!a) return;
      const rawHash = samePageHashOf(a, window.location);
      if (!rawHash) return;
      const found = findHashTarget(sections, rawHash);
      if (!found) return;
      closeMenu();
      if (found.idx === -1) return;
      ev.preventDefault();
      if (ctx.isLocked()) return;
      history.replaceState(null, '', `#${found.id}`);
      if (sections[found.idx] === found.target) {
        ctx.goTo(found.idx, { focus: true });
      } else {
        ctx.goTo(found.idx, { focus: true });
        found.target.scrollIntoView({ behavior: ctx.reduce() ? 'auto' : 'smooth', block: 'start' });
      }
    },
    { signal },
  );
}
