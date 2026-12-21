import { createFlightDom, drawPlane, hidePlaneElements, markRail, syncDock } from './flight-dom';
import type { FlightDom } from './flight-dom.types';
import { createGuard } from './flight-guard';
import { createFlightClock } from './flight-clock';
import { createFxLevel, createTransitionMeter, sessionStore } from './flight-fx';
import { endJudging, judgeFrame } from './flight-judge';
import { parkOf } from './flight-math';
import type { FlightRuntime } from './flight-runtime.types';
import { bindSceneHints, layoutScenes, readPlace, releaseScenes } from './flight-scenes';
import { writtenTop } from './flight-sync-logic';
import { cssTimings } from './flight-timing';
import { restoreAuto } from './flight-restoration';
import { FACE_DIR } from './flight-types';

/**
 * Creates the runtime. If anything throws on the way, what was already set (listeners, timing variables, `--bar`,
 * the plane, the veil and the rail) is taken off again before the error goes on: the page is left as it was (INV-007).
 */
export function createFlightRuntime(sections: HTMLElement[]): FlightRuntime {
  const ac = new AbortController();
  try {
    return buildFlightRuntime(sections, ac);
  } catch (error) {
    abandonRuntime(ac);
    throw error;
  }
}

function abandonRuntime(ac: AbortController): void {
  const root = document.documentElement;
  ac.abort();
  Object.keys(cssTimings()).forEach((name) => {
    root.style.removeProperty(name);
  });
  document.querySelectorAll('.plane, .zoomveil, .rail').forEach((el) => {
    el.remove();
  });
  releaseScenes(root, { section: null, inner: 0 });
}

function buildFlightRuntime(sections: HTMLElement[], ac: AbortController): FlightRuntime {
  const root = document.documentElement;
  const header = document.querySelector<HTMLElement>('.site-header');
  const { signal } = ac;

  let activeIndex = -1;
  let landedIdx = -2;

  const rt: FlightRuntime = {
    root,
    sections,
    header,
    ac,
    signal,
    dom: null as unknown as FlightDom,
    G: layoutScenes(root, sections, header),
    F: { mode: 'parked', target: 0, pos: null, faceS: 1 },
    clock: createFlightClock(),
    fx: createFxLevel(location.search, sessionStore),
    meter: createTransitionMeter(),
    inFlight: false,
    destroyed: false,
    interactive: false,
    loopOn: false,
    tickRaf: 0,
    wobbleTimer: 0,
    atEnd: false,
    sliding: false,
    written: window.scrollY,
    onForeign: null,
    scrollPage: (top) => {
      // The browser moved the page since the last write (find, focus): keep where, before it is overwritten.
      if (Math.abs(window.scrollY - rt.written) > 1) rt.onForeign?.(window.scrollY);
      window.scrollTo({ top, behavior: 'instant' });
      rt.written = writtenTop(top, document.documentElement.scrollHeight - window.innerHeight);
    },
    destroy: () => {
      rt.destroyBase();
    },
    goToRef: () => {},
    finishFlight: () => {},
    guard: createGuard(
      () => rt.destroyed,
      () => {
        rt.destroy();
      },
    ),
    frameStart: (now) => {
      rt.clock.advance(now);
      judgeFrame(rt.meter, document.hidden, now);
    },
    loopEnded: () => {
      const level = endJudging(rt.meter, rt.fx);
      if (level) root.dataset.fx = level;
    },
    syncInFlight: () => {
      const inFlight = rt.F.mode !== 'parked';
      if (inFlight === rt.inFlight) return;
      rt.inFlight = inFlight;
      root.classList.toggle('is-in-flight', inFlight);
    },
    topOf: (i) => {
      const max = Math.max(0, document.documentElement.scrollHeight - rt.G.vh);
      if (i === 0) return 0;
      return rt.atEnd && i === sections.length - 1 ? max : Math.min(rt.G.tops[i], max);
    },
    jumpTo: (i) => {
      rt.scrollPage(rt.topOf(i));
    },
    relayout: () => {
      rt.G = layoutScenes(root, sections, header);
    },
    setActive: (i) => {
      if (i === activeIndex) return;
      activeIndex = i;
      markRail(rt.dom, i);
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
      if (rt.destroyed) return;
      rt.wobbleTimer = window.setTimeout(
        rt.guard(() => {
          if (rt.destroyed) return;
          if (rt.F.mode === 'parked' && !document.hidden && rt.F.pos && rt.F.pos.vis > 0.9) {
            rt.dom.plane.classList.remove('is-wobble');
            rt.dom.plane.getBoundingClientRect();
            rt.dom.plane.classList.add('is-wobble');
          }
          rt.scheduleWobble(false);
        }),
        first ? 1600 : 4500 + Math.random() * 3500,
      );
    },
    draw: (...args) => {
      syncDock(rt.dom, rt.F.mode === 'parked' ? (rt.G.pads[rt.F.target]?.el ?? null) : null);
      drawPlane(rt.dom, rt.F, rt.clock.takeDt(), ...args);
    },
    parkPlane: () => {
      const k = rt.F.target;
      const kind = parkOf(sections, k);
      const pad = rt.G.pads[k];
      if (kind === 'logo' || kind === 'cabin' || !pad) {
        rt.hidePlane();
        rt.landedOn(-1);
        return;
      }
      // The plane faces its way at once, then CSS keeps it on its pad (D-05).
      rt.F.faceS = FACE_DIR[kind];
      rt.draw(pad.x, pad.y, 0, FACE_DIR[kind], 0, rt.G.vw < 768);
      rt.landedOn(k);
      rt.scheduleWobble(true);
    },
    hidePlane: () => {
      hidePlaneElements(rt.dom, rt.F);
    },
    destroyBase: () => {
      // Where the reader is, read while the scenes still scroll.
      const keep = readPlace(sections[rt.F.target], rt.atEnd);
      // Release first: whatever fails below, the visitor is never trapped (INV-007).
      root.classList.remove('scroll-locked');
      restoreAuto();
      rt.destroyed = true;
      rt.loopOn = false;
      ac.abort();
      if (rt.tickRaf) cancelAnimationFrame(rt.tickRaf);
      rt.tickRaf = 0;
      window.clearTimeout(rt.wobbleTimer);
      rt.dom.plane.remove();
      rt.dom.veil.remove();
      rt.dom.rail.remove();
      rt.G.pads.forEach((p) => {
        p?.el.classList.remove('is-landed');
      });
      sections.forEach((s) => {
        s.classList.remove('is-current');
      });
      root.classList.remove(
        'flight-ready',
        'flight-interactive',
        'cabin-arrive',
        'cabin-leave',
        'is-in-flight',
      );
      Object.keys(cssTimings()).forEach((name) => {
        root.style.removeProperty(name);
      });
      delete root.dataset.fx;
      delete root.dataset.flightInit;
      // The stage stays in view, and no inner position, `--bar` or hidden header is left behind (D-14).
      releaseScenes(root, keep);
      if (import.meta.env.DEV) delete window.__flight;
    },
  };

  Object.entries(cssTimings()).forEach(([name, value]) => {
    root.style.setProperty(name, value);
  });
  document.addEventListener(
    'visibilitychange',
    rt.guard(() => {
      if (document.hidden) rt.meter.discard();
    }),
    { signal },
  );
  rt.dom = createFlightDom(
    sections,
    rt.guard((i) => {
      rt.goToRef(i);
    }),
    signal,
  );
  bindSceneHints(signal, rt.guard);
  rt.dom.plane.addEventListener(
    'animationend',
    rt.guard(() => {
      rt.dom.plane.classList.remove('is-wobble');
    }),
    { signal },
  );

  return rt;
}
