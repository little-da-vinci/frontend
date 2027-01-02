import { createFlightDom, drawPlane, hidePlaneElements } from './flight-dom';
import type { FlightDom } from './flight-dom.types';
import { computeGeometry } from './flight-math';
import { restoreAuto } from './flight-restoration';
import type { FlightRuntime } from './flight-runtime.types';
import { readPlace, releaseScenes } from './flight-scenes';

export function createFlightRuntime(sections: HTMLElement[]): FlightRuntime {
  const root = document.documentElement;
  const header = document.querySelector<HTMLElement>('.site-header');
  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ac = new AbortController();
  const { signal } = ac;

  let activeIndex = -1;
  let landedIdx = -2;

  const rt: FlightRuntime = {
    root,
    sections,
    header,
    reduceMQ,
    ac,
    signal,
    dom: null as unknown as FlightDom,
    G: computeGeometry(sections, header),
    F: {
      mode: 'parked',
      target: 0,
      t0: 0,
      from: null,
      sy0: 0,
      exitSide: 'right',
      waitUntil: 0,
      lockUntil: 0,
      pos: null,
      faceS: 1,
      away: false,
      fromZoom: false,
      veil: 0,
    },
    destroyed: false,
    interactive: false,
    lastScrollT: 0,
    loopOn: false,
    tickRaf: 0,
    wobbleTimer: 0,
    cabinArriveTimer: 0,
    scrollTimer: 0,
    busyUntil: 0,
    goToRef: () => {},
    reduce: () => reduceMQ.matches,
    isZoomPhase: () => rt.F.mode === 'zoomin' || rt.F.mode === 'zoomout' || rt.F.mode === 'reveal',
    isLocked: () => rt.isZoomPhase() || (rt.F.mode !== 'parked' && performance.now() < rt.busyUntil),
    topOf: (i) => Math.min(rt.G.tops[i], document.documentElement.scrollHeight - rt.G.vh),
    jumpTo: (i) => {
      window.scrollTo({ top: rt.topOf(i), behavior: 'instant' });
    },
    relayout: () => {
      rt.G = computeGeometry(sections, header);
    },
    setActive: (i) => {
      if (i === activeIndex) return;
      activeIndex = i;
      rt.dom.railDots.forEach((d, k) => d.toggleAttribute('aria-current', k === i));
      sections.forEach((s, k) => s.classList.toggle('is-current', k === i));
    },
    markInteractive: () => {
      if (rt.interactive) return;
      rt.interactive = true;
      root.classList.add('flight-interactive');
    },
    landedOn: (k) => {
      if (k === landedIdx) return;
      landedIdx = k;
      rt.G.pads.forEach((p, j) => {
        if (p) p.el.classList.toggle('is-landed', j === k);
      });
    },
    scheduleWobble: (first) => {
      window.clearTimeout(rt.wobbleTimer);
      if (rt.destroyed || rt.reduce()) return;
      rt.wobbleTimer = window.setTimeout(
        () => {
          if (rt.destroyed) return;
          if (rt.F.mode === 'parked' && !document.hidden && rt.F.pos && rt.F.pos.vis > 0.9) {
            rt.dom.plane.classList.remove('is-wobble');
            rt.dom.plane.getBoundingClientRect();
            rt.dom.plane.classList.add('is-wobble');
          }
          rt.scheduleWobble(false);
        },
        first ? 1600 : 4500 + Math.random() * 3500,
      );
    },
    draw: (...args) => {
      drawPlane(rt.dom, rt.F, ...args);
    },
    hidePlane: () => {
      hidePlaneElements(rt.dom, rt.F);
    },
    destroyBase: () => {
      const lastIdx = sections.length - 1;
      const atEnd = window.scrollY > rt.G.tops[lastIdx] + 2;
      const place = readPlace(sections[rt.F.target], atEnd);
      rt.destroyed = true;
      rt.loopOn = false;
      rt.busyUntil = 0;
      ac.abort();
      if (rt.tickRaf) cancelAnimationFrame(rt.tickRaf);
      rt.tickRaf = 0;
      [rt.wobbleTimer, rt.cabinArriveTimer, rt.scrollTimer].forEach((id) => {
        window.clearTimeout(id);
      });
      rt.dom.plane.remove();
      rt.dom.veil.remove();
      rt.dom.rail.remove();
      rt.G.pads.forEach((p) => {
        p?.el.classList.remove('is-landed');
      });
      sections.forEach((s) => {
        s.classList.remove('is-current');
      });
      root.classList.remove('flight-ready', 'flight-interactive', 'cabin-arrive', 'cabin-leave', 'scroll-locked');
      restoreAuto();
      releaseScenes(root, place);
      delete root.dataset.flightInit;
      if (import.meta.env.DEV) delete window.__flight;
    },
  };

  rt.dom = createFlightDom(
    sections,
    (i) => {
      rt.goToRef(i);
    },
    signal,
  );
  rt.dom.plane.addEventListener(
    'animationend',
    () => {
      rt.dom.plane.classList.remove('is-wobble');
    },
    { signal },
  );

  return rt;
}
