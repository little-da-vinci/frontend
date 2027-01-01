export function lockRestoration(): void {
  try {
    history.scrollRestoration = 'manual';
  } catch {
    // Some browsers refuse.
  }
}

export function restoreAuto(): void {
  try {
    history.scrollRestoration = 'auto';
  } catch {
    // Some browsers refuse.
  }
}
