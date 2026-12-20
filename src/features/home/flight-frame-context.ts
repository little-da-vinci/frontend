import type { PhaseStepContext } from './flight-landing.types';
import type { FlightRuntime } from './flight-runtime.types';

/** What the phases of a frame may read and change of the runtime. */
export function frameContext(rt: FlightRuntime): PhaseStepContext {
  return {
    F: rt.F,
    getGeometry: () => rt.G,
    sections: rt.sections,
    root: rt.root,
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
  };
}
