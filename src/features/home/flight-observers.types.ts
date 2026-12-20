export interface FlightObserversContext {
  signal: AbortSignal;
  guard: <A extends unknown[]>(fn: (...args: A) => void) => (...args: A) => void;
  isDestroyed: () => boolean;
  onScrollTick: (now: number) => void;
  onRelayout: () => void;
  markInteractive: () => void;
  setLastScrollT: (t: number) => void;
  isLoopOn: () => boolean;
}
