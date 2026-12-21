export interface FlightObserversContext {
  signal: AbortSignal;
  guard: <A extends unknown[]>(fn: (...args: A) => void) => (...args: A) => void;
  isDestroyed: () => boolean;
  onRelayout: () => void;
  markInteractive: () => void;
}
