import { applyVeil } from './flight-dom';
import { createDirector } from './flight-director';
import { createWheelGesture } from './flight-gesture';
import { bindFlightInputListeners } from './flight-input';
import { parkOf, viewIndex } from './flight-math';
import { placeAtStart } from './flight-start';
import { alignAfterResize } from './flight-resize-align';
import { createFlightNavigation } from './flight-navigation';
import { bindFlightObservers } from './flight-observers';
import { frameContext } from './flight-frame-context';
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

  let rt: ReturnType<typeof createFlightRuntime>;
  try {
    rt = createFlightRuntime(sections);
  } catch (error) {
    delete root.dataset.flightInit;
    throw error;
  }
  try {
    return buildEngine(rt, root, sections);
  } catch (error) {
    // Whatever went wrong, the page is released (INV-007).
    rt.destroy();
    throw error;
  }
}

function buildEngine(
  rt: ReturnType<typeof createFlightRuntime>,
  root: HTMLElement,
  sections: HTMLElement[],
): FlightEngineHandle {
  const N = sections.length;
  let cleanupObservers: (() => void) | null = null;
  rt.destroy = () => {
    if (rt.destroyed) return;
    try {
      cleanupObservers?.();
    } finally {
      rt.destroyBase();
    }
  };

  const tick = rt.guard((now: number): void => {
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
      director.landed();
    }
  });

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
    guard: rt.guard,
    isDestroyed: () => rt.destroyed,
    isZoomPhase: rt.isZoomPhase,
    beginTransition: (i) => {
      if (i !== rt.F.target) rt.meter.start();
    },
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
  const wheel = createWheelGesture();
  const director = createDirector({
    rt,
    goTo: nav.goTo,
    onFlightStart: () => {
      wheel.consume();
    },
  });
  rt.goToRef = (i) => {
    director.dispatch({ kind: 'goto', stop: i, focus: true });
  };

  function render(now?: number): void {
    if (rt.destroyed) return;
    const tNow = now || performance.now();
    const sy = window.scrollY;
    const view = viewIndex(rt.G, sy, N);
    rt.setActive(view);

    if (rt.F.mode === 'parked' && view !== rt.F.target) {
      rt.atEnd = false;
      const touchCabin = parkOf(sections, view) === 'cabin' || parkOf(sections, rt.F.target) === 'cabin';
      nav.fly(view, touchCabin ? undefined : { overshoot: true });
    } else if (
      !rt.isZoomPhase() &&
      rt.F.mode !== 'parked' &&
      view !== rt.F.target &&
      tNow > rt.F.lockUntil &&
      tNow >= rt.busyUntil &&
      tNow - rt.lastScrollT > SETTLE_MS
    ) {
      rt.F.target = view;
    }
    rt.F.veil = 0;

    stepFlightFrame(frameContext(rt), tNow, sy, rt.G.vw < 768);

    applyVeil(rt.dom, rt.F.veil);
    rt.syncInFlight();
  }

  bindFlightInputListeners({
    sections,
    signal: rt.signal,
    guard: rt.guard,
    wheel,
    dispatch: director.dispatch,
    currentStop: director.stop,
    serial: director.serial,
    markInteractive: rt.markInteractive,
    clearPending: director.clearPending,
  });

  cleanupObservers = bindFlightObservers({
    signal: rt.signal,
    guard: rt.guard,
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

  placeAtStart(rt, startLoop);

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
      rt.destroy();
    },
  };
}
