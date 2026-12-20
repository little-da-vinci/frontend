import { createDirector } from './flight-director';
import { createWheelGesture } from './flight-gesture';
import { bindFlightInputListeners } from './flight-input';
import { viewIndex } from './flight-math';
import { placeAtStart } from './flight-start';
import { alignAfterResize } from './flight-resize-align';
import { bindFlightObservers } from './flight-observers';
import { createFlightRunner } from './flight-runner';
import { createFlightRuntime } from './flight-runtime';
import type { FlightEngineHandle, FlightMode, ParkKind } from './flight-types';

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

  const runner = createFlightRunner(rt, () => {
    director.landed();
  });
  rt.finishFlight = runner.finish;
  const wheel = createWheelGesture();
  const director = createDirector({
    rt,
    runner,
    onFlightStart: () => {
      wheel.consume();
    },
  });
  rt.goToRef = (i) => {
    director.dispatch({ kind: 'goto', stop: i, focus: true });
  };

  /** The browser moved the page while the plane is parked: the plane lands on the stop shown. */
  function render(): void {
    if (rt.destroyed || rt.F.mode !== 'parked') return;
    const view = viewIndex(rt.G, window.scrollY, N);
    if (view === rt.F.target) return;
    rt.atEnd = false;
    runner.start(view, { landingOnly: true });
  }

  bindFlightInputListeners({
    sections,
    signal: rt.signal,
    guard: rt.guard,
    wheel,
    dispatch: director.dispatch,
    currentStop: director.stop,
    serial: director.serial,
    busy: director.busy,
    route: director.route,
    scroller: director.scroller,
    markInteractive: rt.markInteractive,
    clearPending: director.clearPending,
  });

  cleanupObservers = bindFlightObservers({
    signal: rt.signal,
    guard: rt.guard,
    isDestroyed: () => rt.destroyed,
    onScrollTick: () => {
      render();
    },
    onRelayout: () => {
      alignAfterResize(rt);
      render();
    },
    markInteractive: rt.markInteractive,
    isLoopOn: () => rt.loopOn,
  });

  placeAtStart(rt, runner);

  root.dataset.fx = rt.fx.level();
  root.classList.add('flight-ready');
  if (import.meta.env.DEV) {
    window.__flight = {
      goTo: (i, opts) => {
        director.dispatch({ kind: 'goto', stop: i, focus: opts?.focus });
      },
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
