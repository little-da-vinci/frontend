/**
 * Wraps a listener, timer or frame of the engine: an exception releases the page instead of leaving it locked
 * (D-12, INV-007), and nothing runs once the engine is destroyed.
 */
export function createGuard(
  isDestroyed: () => boolean,
  destroy: () => void,
): <A extends unknown[]>(fn: (...args: A) => void) => (...args: A) => void {
  return (fn) =>
    (...args) => {
      if (isDestroyed()) return;
      try {
        fn(...args);
      } catch (error) {
        console.error('[flight] the engine failed and releases the page', error);
        destroy();
      }
    };
}
