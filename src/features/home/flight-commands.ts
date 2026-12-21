/**
 * The only thing an input produces is a command (ADR-0001). This module is pure: which stop a command
 * leads to, which key gives which command, and the one command remembered during a flight (D-16, D-17).
 */

export type FlightCommand =
  | { kind: 'next'; focus?: boolean }
  | { kind: 'previous'; focus?: boolean }
  | { kind: 'first'; focus?: boolean }
  | { kind: 'last'; focus?: boolean }
  /**
   * `reveal`: the id of a target inside the stage, which its scene scrolls to (D-29). `keep`: the browser moved
   * the page here (D-25), so the scene keeps its inner scroll and the focused element is brought into view.
   */
  | { kind: 'goto'; stop: number; focus?: boolean; reveal?: string; keep?: boolean };

/**
 * The hash of a link that goes to a place on this same page, or null (D-29). A link to `#main` stays native,
 * and so does one whose query differs (`/?fx=lite#x`): taking it over would drop the query.
 */
export function samePageHashOf(
  url: { origin: string; pathname: string; search: string; hash: string },
  here: { origin: string; pathname: string; search: string },
): string | null {
  if (url.origin !== here.origin || url.pathname !== here.pathname || url.search !== here.search) return null;
  if (!url.hash || url.hash === '#main') return null;
  return url.hash.slice(1);
}

/** The stop a command leads to from `current`, among `stops` stops (0 to `stops - 1`). */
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

export interface CommandQueue {
  /** Gives a command: the stop to go to now, or null (remembered while busy, or nothing to do). */
  give: (command: FlightCommand, state: { current: number; busy: boolean }) => number | null;
  /** A flight has landed: the stop of the remembered command, or null. It is run once. */
  landed: (current: number) => { stop: number; command: FlightCommand } | null;
  /** Forgets the remembered command (the menu was opened). */
  clear: () => void;
  pending: () => FlightCommand | null;
}

/** One slot: the latest command replaces the former, and it is resolved where the flight lands (D-16). */
export function createCommandQueue(stops: number): CommandQueue {
  let slot: FlightCommand | null = null;
  return {
    give(command, { current, busy }) {
      if (busy) {
        slot = command;
        return null;
      }
      const to = stopFor(current, command, stops);
      return to === current ? null : to;
    },
    landed(current) {
      const command = slot;
      slot = null;
      if (!command) return null;
      const stop = stopFor(current, command, stops);
      return stop === current ? null : { stop, command };
    },
    clear() {
      slot = null;
    },
    pending: () => slot,
  };
}

export interface KeyInput {
  key: string;
  shiftKey: boolean;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
}

export interface KeyContext {
  /** A field, a select or an editable element has the focus. */
  typing: boolean;
  menuOpen: boolean;
  /** The focus is on a button or a `summary`: Space belongs to it. */
  onButton: boolean;
}

/** The command a key gives, or null when the key is left to the browser (D-17). */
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
