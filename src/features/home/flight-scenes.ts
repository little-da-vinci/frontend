import { computeGeometry } from './flight-math';
import { isMenuOpen } from './flight-native';
import { EDGE_PX, isLong } from './flight-scroll';

function scrollers(): HTMLElement[] {
  const all = Array.from(document.querySelectorAll<HTMLElement>('.scene'));
  const footer = document.querySelector<HTMLElement>('.site-footer');
  if (footer) all.push(footer);
  return all;
}

export function measureBar(root: HTMLElement): void {
  const bar = document.querySelector<HTMLElement>('.mobile-cta');
  const shown = bar && getComputedStyle(bar).display !== 'none';
  if (shown) root.style.setProperty('--bar', `${String(bar.getBoundingClientRect().height)}px`);
  else if (!bar || !isMenuOpen()) root.style.removeProperty('--bar');
  markAllMore();
}

export function layoutScenes(root: HTMLElement, sections: HTMLElement[], header: HTMLElement | null) {
  measureBar(root);
  return computeGeometry(sections, header);
}

export function markMore(el: HTMLElement): void {
  const more = isLong({ top: el.scrollTop, height: el.scrollHeight, client: el.clientHeight })
    ? el.scrollHeight - el.clientHeight - el.scrollTop > EDGE_PX
    : false;
  el.classList.toggle('is-more', more);
}

export function markAllMore(): void {
  scrollers().forEach(markMore);
}

export function bindSceneHints(signal: AbortSignal): void {
  window.addEventListener(
    'scroll',
    (ev: Event) => {
      const el = ev.target;
      if (
        el instanceof HTMLElement &&
        (el.classList.contains('scene') || el.classList.contains('site-footer'))
      ) {
        markMore(el);
      }
    },
    { capture: true, passive: true, signal },
  );
}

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
