import type { FlightRuntime } from './flight-runtime.types';
import { shiftToSee } from './flight-sync-logic';

export interface FlightFocus {
  /** The focus moves for the director: `focusin` handlers know that it is not a move by the browser. */
  focusOn: (el: HTMLElement | null | undefined) => void;
  /** The director is moving the focus right now. */
  own: () => boolean;
  /** The focus is in another scene: it follows to `home`, with no outline and no scrolling (D-29). */
  follow: (home: HTMLElement | null) => void;
  /** The heading of stage `i` takes the focus. */
  heading: (i: number) => void;
  /** Moves `scroller` so that the focused element is clear of the header and the contact bar (D-25). */
  see: (scroller: HTMLElement | null) => void;
}

export function createFocus(rt: FlightRuntime): FlightFocus {
  const { sections } = rt;
  let focusing = false;

  const focusOn = (el: HTMLElement | null | undefined): void => {
    focusing = true;
    try {
      el?.focus({ preventScroll: true });
    } finally {
      focusing = false;
    }
  };

  return {
    focusOn,
    own: () => focusing,
    follow(home) {
      const active = document.activeElement;
      if (!active || active === document.body || !home || home.contains(active)) return;
      const insideOther = sections.some((s) => s.contains(active)) || Boolean(active.closest('.site-footer'));
      if (!insideOther) return;
      home.setAttribute('tabindex', '-1');
      home.style.outline = 'none';
      focusOn(home);
    },
    heading(i) {
      const heading = sections[i].querySelector<HTMLElement>('h1, h2');
      heading?.setAttribute('tabindex', '-1');
      focusOn(heading);
    },
    see(scroller) {
      const active = document.activeElement;
      if (!scroller || !active || active === scroller || !scroller.contains(active)) return;
      const bar = document.querySelector<HTMLElement>('.mobile-cta');
      const barTop =
        bar && getComputedStyle(bar).display !== 'none'
          ? bar.getBoundingClientRect().top
          : window.innerHeight;
      const shift = shiftToSee(active.getBoundingClientRect(), rt.G.hh, barTop);
      if (shift) scroller.scrollTo({ top: scroller.scrollTop + shift, behavior: 'instant' });
    },
  };
}
