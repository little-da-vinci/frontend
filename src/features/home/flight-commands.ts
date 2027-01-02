export type FlightCommand =
  | { kind: 'next'; focus?: boolean }
  | { kind: 'previous'; focus?: boolean }
  | { kind: 'first'; focus?: boolean }
  | { kind: 'last'; focus?: boolean }
  | { kind: 'goto'; stop: number; focus?: boolean };

export function samePageHashOf(
  url: { origin: string; pathname: string; search: string; hash: string },
  here: { origin: string; pathname: string; search: string },
): string | null {
  if (url.origin !== here.origin || url.pathname !== here.pathname || url.search !== here.search) return null;
  if (!url.hash || url.hash === '#main') return null;
  return url.hash.slice(1);
}

export function stopFor(current: number, command: FlightCommand, stops: number): number {
  const lastStop = stops - 1;
  let to: number;
  switch (command.kind) {
    case 'next':
      to = current + 1;
      break;
    case 'previous':
      to = current - 1;
      break;
    case 'first':
      to = 0;
      break;
    case 'last':
      to = lastStop;
      break;
    case 'goto':
      to = command.stop;
      break;
  }
  return Math.max(0, Math.min(lastStop, to));
}

export interface KeyInput {
  key: string;
  shiftKey: boolean;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
}

export interface KeyContext {
  typing: boolean;
  menuOpen: boolean;
  onButton: boolean;
}

export function commandForKey(input: KeyInput, ctx: KeyContext): FlightCommand | null {
  if (input.altKey || input.ctrlKey || input.metaKey) return null;
  if (ctx.typing || ctx.menuOpen) return null;
  const { key, shiftKey } = input;
  if (key === ' ') {
    if (ctx.onButton) return null;
    return { kind: shiftKey ? 'previous' : 'next' };
  }
  if (shiftKey) return null;
  switch (key) {
    case 'ArrowDown':
    case 'PageDown':
      return { kind: 'next' };
    case 'ArrowUp':
    case 'PageUp':
      return { kind: 'previous' };
    case 'Home':
      return { kind: 'first' };
    case 'End':
      return { kind: 'last' };
    default:
      return null;
  }
}
