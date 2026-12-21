import { isLong, EDGE_PX } from './flight-scroll';
import { computeGeometry } from './flight-math';
import { isMenuOpen } from './flight-native';

/**
 * The DOM side of the scenes (D-02, D-20, D-23): the contact bar, the hint at the bottom edge of a scene
 * that has more, and giving the page back without hiding anything.
 */

/** The scrollers of the page while it is locked: the scenes and the footer. */
function scrollers(): HTMLElement[] {
  const all = Array.from(document.querySelectorAll<HTMLElement>('.scene'));
  const footer = document.querySelector<HTMLElement>('.site-footer');
  if (footer) all.push(footer);
  return all;
}

/**
 * Writes the measured height of the fixed contact bar as `--bar` on `html` (D-02). With no bar (from 768 px
 * of width) the property goes, and the style sheet says 0. While the menu hides the bar, it keeps its value.
 * The hints are marked right after, since every stage height depends on it.
 */
export function measureBar(root: HTMLElement): void {
  const bar = document.querySelector<HTMLElement>('.mobile-cta');
  const shown = bar && getComputedStyle(bar).display !== 'none';
  if (shown) root.style.setProperty('--bar', `${String(bar.getBoundingClientRect().height)}px`);
  else if (!bar || !isMenuOpen()) root.style.removeProperty('--bar');
  markAllMore();
}

/** The geometry of the stops, measured after the bar: every stage height depends on it (D-02). */
export function layoutScenes(root: HTMLElement, sections: HTMLElement[], header: HTMLElement | null) {
  measureBar(root);
  return computeGeometry(sections, header);
}

/** Marks a scroller that has more below its visible part, for the soft shadow at its edge. */
export function markMore(el: HTMLElement): void {
  const more = isLong({ top: el.scrollTop, height: el.scrollHeight, client: el.clientHeight })
    ? el.scrollHeight - el.clientHeight - el.scrollTop > EDGE_PX
    : false;
  el.classList.toggle('is-more', more);
}

export function markAllMore(): void {
  scrollers().forEach(markMore);
}

/** Keeps the shadows right while a scene is read (`scroll` does not bubble: capture phase). */
export function bindSceneHints(
  signal: AbortSignal,
  guard: <A extends unknown[]>(fn: (...args: A) => void) => (...args: A) => void,
): void {
  window.addEventListener(
    'scroll',
    guard((ev: Event) => {
      const el = ev.target;
      if (
        el instanceof HTMLElement &&
        (el.classList.contains('scene') || el.classList.contains('site-footer'))
      ) {
        markMore(el);
      }
    }),
    { capture: true, passive: true, signal },
  );
}

/**
 * Gives the page back (INV-007, D-14): the stage the reader was on stays in view, at the place inside it where
 * they were, and nothing the lock set is left behind. The caller has taken `scroll-locked` off first.
 */
/** Where the reader is: the stage (or the footer at the end) and how far it is scrolled inside. */
export function readPlace(
  section: HTMLElement | undefined,
  atEnd: boolean,
): { section: HTMLElement | null; inner: number } {
  try {
    const el = atEnd ? document.querySelector<HTMLElement>('.site-footer') : (section ?? null);
    const scroller = atEnd ? el : (el?.closest<HTMLElement>('.scene') ?? null);
    return { section: el, inner: scroller?.scrollTop ?? 0 };
  } catch {
    return { section: null, inner: 0 };
  }
}

export function releaseScenes(root: HTMLElement, keep: { section: HTMLElement | null; inner: number }): void {
  root.style.removeProperty('--bar');
  scrollers().forEach((el) => {
    el.classList.remove('is-more');
  });
  document.querySelector('.site-header')?.classList.remove('is-hidden');
  if (!keep.section) return;
  const header = document.querySelector<HTMLElement>('.site-header');
  const top = keep.section.getBoundingClientRect().top + window.scrollY - (header?.offsetHeight ?? 0);
  window.scrollTo({ top: Math.max(0, top + keep.inner), behavior: 'instant' });
}
