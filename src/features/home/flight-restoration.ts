/** Scroll restoration of the browser (D-26): while the page is locked the engine puts it back, not the browser. */

export function lockRestoration(): void {
  try {
    history.scrollRestoration = 'manual';
  } catch {
    // Some browsers refuse; Back and reload then fall back on the stop kept in `history.state`.
  }
}

/** A release gives the browser its own restoration back. */
export function restoreAuto(): void {
  try {
    history.scrollRestoration = 'auto';
  } catch {
    // Some browsers refuse; nothing else to do.
  }
}
