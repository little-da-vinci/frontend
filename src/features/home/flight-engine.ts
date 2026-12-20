import { applyVeil } from './flight-dom';
import { bindFlightInputListeners, findHashTarget } from './flight-input';
import { parkOf, viewIndex } from './flight-math';
import { alignAfterResize } from './flight-resize-align';
import { createFlightNavigation } from './flight-navigation';
import { bindFlightObservers } from './flight-observers';
import { stepFlightFrame } from './flight-phases';
import { createFlightRuntime } from './flight-runtime';
import { SETTLE_MS, type FlightEngineHandle, type FlightMode, type ParkKind } from './flight-types';

export type { FlightEngineHandle, FlightMode, ParkKind };

export function initFlightEngine(): FlightEngineHandle | null {
  const root = document.documentElement;
  if (root.dataset.flightInit === 'true') return null;

  const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-stage]'));
  if (!sections.length) return null;
  root.dataset.flightInit = 'true';

  const rt = createFlightRuntime(sections);
  const N = sections.length;

  function tick(now: number): void {
    rt.tickRaf = 0;
    if (rt.destroyed) {
      rt.loopOn = false;
      return;
    }
    rt.frameStart(now);
    render(now);
    if (rt.F.mode !== 'parked') rt.tickRaf = requestAnimationFrame(tick);
    else {
      rt.loopOn = false;
      rt.loopEnded();
    }
  }

  const startLoop = () => {
    if (rt.loopOn || rt.destroyed) return;
    rt.loopOn = true;
    rt.clock.reset();
    rt.tickRaf = requestAnimationFrame(tick);
  };

  const nav = createFlightNavigation({
    F: rt.F,
    dom: rt.dom,
    root,
    sections,
    getGeometry: () => rt.G,
    reduce: rt.reduce,
    isDestroyed: () => rt.destroyed,
    isZoomPhase: rt.isZoomPhase,
    beginTransition: (i) => {
      if (i !== rt.F.target) rt.meter.start();
    },
    isLocked: rt.isLocked,
    topOf: rt.topOf,
    setActive: rt.setActive,
    markInteractive: rt.markInteractive,
    startLoop,
    render: (now) => {
      render(now);
    },
    clearWobble: () => {
      window.clearTimeout(rt.wobbleTimer);
    },
    getScrollTimer: () => rt.scrollTimer,
    setScrollTimer: (id) => {
      rt.scrollTimer = id;
    },
    setBusyUntil: (v) => {
      rt.busyUntil = v;
    },
  });
  rt.goToRef = nav.goTo;

  function render(now?: number): void {
    if (rt.destroyed) return;
    const tNow = now || performance.now();
    const sy = window.scrollY;
    const view = viewIndex(rt.G, sy, N);
    rt.setActive(view);

    if (rt.F.mode === 'parked' && view !== rt.F.target) {
      const touchCabin = parkOf(sections, view) === 'cabin' || parkOf(sections, rt.F.target) === 'cabin';
      nav.fly(view, touchCabin ? undefined : { overshoot: true });
    } else if (
      !rt.isZoomPhase() &&
      rt.F.mode !== 'parked' &&
      view !== rt.F.target &&
      tNow > rt.F.lockUntil &&
      !rt.isLocked() &&
      tNow - rt.lastScrollT > SETTLE_MS
    ) {
      rt.F.target = view;
    }
    rt.F.veil = 0;

    stepFlightFrame(
      {
        F: rt.F,
        getGeometry: () => rt.G,
        sections,
        root,
        isDestroyed: () => rt.destroyed,
        isLite: () => rt.fx.level() === 'lite',
        isInteractive: () => rt.interactive,
        getLastScrollT: () => rt.lastScrollT,
        getBusyUntil: () => rt.busyUntil,
        setBusyUntil: (v) => {
          rt.busyUntil = v;
        },
        getCabinArriveTimer: () => rt.cabinArriveTimer,
        setCabinArriveTimer: (v) => {
          rt.cabinArriveTimer = v;
        },
        jumpTo: rt.jumpTo,
        setActive: rt.setActive,
        landedOn: rt.landedOn,
        scheduleWobble: rt.scheduleWobble,
        draw: rt.draw,
        hidePlane: rt.hidePlane,
      },
      tNow,
      sy,
      rt.G.vw < 768,
    );

    applyVeil(rt.dom, rt.F.veil);
    rt.syncInFlight();
  }

  bindFlightInputListeners({
    sections,
    signal: rt.signal,
    getGeometry: () => rt.G,
    reduce: rt.reduce,
    isLocked: rt.isLocked,
    markInteractive: rt.markInteractive,
    setBusyUntil: (v) => {
      rt.busyUntil = v;
    },
    goTo: nav.goTo,
  });

  const cleanupObservers = bindFlightObservers({
    signal: rt.signal,
    reduceMQ: rt.reduceMQ,
    isDestroyed: () => rt.destroyed,
    onScrollTick: (t) => {
      render(t);
    },
    onRelayout: () => {
      alignAfterResize(rt);
      render();
    },
    markInteractive: rt.markInteractive,
    setLastScrollT: (t) => {
      rt.lastScrollT = t;
    },
    isLoopOn: () => rt.loopOn,
  });

  let startIdx = viewIndex(rt.G, window.scrollY, N);
  if (location.hash && window.scrollY < 4) {
    const found = findHashTarget(sections, location.hash.slice(1));
    if (found && found.idx > 0) {
      rt.jumpTo(found.idx);
      startIdx = found.idx;
    }
  }
  rt.F.target = startIdx;
  rt.setActive(startIdx);
  if (!rt.reduce()) {
    rt.F.mode = 'parked';
    if (parkOf(sections, rt.F.target) === 'logo') {
      rt.F.away = false;
      rt.hidePlane();
    } else if (parkOf(sections, rt.F.target) === 'cabin') {
      rt.F.away = true;
      rt.hidePlane();
      rt.landedOn(-1);
    } else {
      rt.F.mode = 'wait';
      rt.F.waitUntil = performance.now() + 450;
      startLoop();
    }
  } else {
    render();
  }

  root.dataset.fx = rt.fx.level();
  root.classList.add('flight-ready');
  if (import.meta.env.DEV) {
    window.__flight = {
      goTo: nav.goTo,
      F: rt.F,
      get G() {
        return rt.G;
      },
    };
  }

  return {
    destroy() {
      if (rt.destroyed) return;
      cleanupObservers();
      rt.destroyBase();
    },
  };
}
