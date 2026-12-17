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

export function bindFlightObservers(ctx: FlightObserversContext): () => void {
  const { signal } = ctx;
  let scrollRaf = 0;
  let relayoutRaf = 0;

  const scheduleRelayout = () => {
    if (ctx.isDestroyed() || relayoutRaf) return;
    relayoutRaf = requestAnimationFrame(() => {
      relayoutRaf = 0;
      if (!ctx.isDestroyed()) ctx.onRelayout();
    });
  };

  window.addEventListener(
    'scroll',
    () => {
      ctx.setLastScrollT(performance.now());
      ctx.markInteractive();
      if (ctx.isLoopOn() || scrollRaf) return;
      scrollRaf = requestAnimationFrame((t) => {
        scrollRaf = 0;
        if (!ctx.isDestroyed()) ctx.onScrollTick(t);
      });
    },
    { passive: true, signal },
  );

  window.addEventListener('resize', scheduleRelayout, { passive: true, signal });
  if (document.readyState !== 'complete') {
    window.addEventListener('load', scheduleRelayout, { once: true, signal });
  }
  if ('fonts' in document) {
    void document.fonts.ready.then(() => {
      if (!ctx.isDestroyed()) scheduleRelayout();
    });
  }

  let resizeObserver: ResizeObserver | null = null;
  if ('ResizeObserver' in window) {
    let lastW = -1;
    let lastH = -1;
    resizeObserver = new ResizeObserver((entries) => {
      const entry = entries.at(0);
      if (!entry) return;
      const { width, height } = entry.contentRect;
      if (lastW === -1) {
        lastW = width;
        lastH = height;
        return;
      }
      if (Math.abs(width - lastW) < 1 && Math.abs(height - lastH) < 1) return;
      lastW = width;
      lastH = height;
      scheduleRelayout();
    });
    resizeObserver.observe(document.getElementById('main') || document.body);
  }

  ctx.reduceMQ.addEventListener('change', scheduleRelayout, { signal });

  return () => {
    if (scrollRaf) cancelAnimationFrame(scrollRaf);
    if (relayoutRaf) cancelAnimationFrame(relayoutRaf);
    scrollRaf = relayoutRaf = 0;
    resizeObserver?.disconnect();
  };
}
