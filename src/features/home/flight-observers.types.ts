export interface FlightObserversContext {
  signal: AbortSignal;
  reduceMQ: MediaQueryList;
  isDestroyed: () => boolean;
  onScrollTick: (now: number) => void;
  onRelayout: () => void;
  markInteractive: () => void;
  setLastScrollT: (t: number) => void;
  isLoopOn: () => boolean;
}
