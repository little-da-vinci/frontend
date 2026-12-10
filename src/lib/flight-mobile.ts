import type { FlightEngineHandle, FlightInitOptions } from './flight-engine';
import { PLANE_SVG } from './plane-svg';

/**
 * Mobile-lite flight (< 768px).
 *
 * Unlike the desktop engine there is no fixed-position plane, no scroll listener and no layout
 * measuring while scrolling. The plane is parked *inside* the landing pad ring, so the browser scrolls
 * it together with the page. An IntersectionObserver only decides when to play a short swoop-in onto
 * the next pad that scrolls into view.
 */

type PadKind = 'tr' | 'tl' | 'runway';

const LAND_MS = 750;
const INTRO_MS = 900;
const OFFSCREEN_PX = 150;
const RUNWAY_RING_LEFT_VW = 62;

const FACE: Record<PadKind, 1 | -1> = { tr: -1, tl: 1, runway: 1 };

function padKindOf(section: HTMLElement | null): PadKind {
  const raw = section?.getAttribute('data-park');
  return raw === 'tl' || raw === 'runway' ? raw : 'tr';
}

function buildPlane(face: 1 | -1, fixed = false): HTMLElement {
  const el = document.createElement('div');
  el.className = fixed ? 'plane-lite plane-lite--fixed' : 'plane-lite';
  el.setAttribute('aria-hidden', 'true');
  el.style.setProperty('--face', String(face));
  el.innerHTML = `<div class="plane-lite__shadow"></div><div class="plane-lite__body">${PLANE_SVG}</div>`;
  return el;
}

function startOffset(kind: PadKind): string {
  if (kind === 'runway') return `calc(-${RUNWAY_RING_LEFT_VW}vw - 140px)`;
  return kind === 'tl' ? `-${OFFSCREEN_PX}px` : `${OFFSCREEN_PX}px`;
}

export function initFlightMobile(options: FlightInitOptions = {}): FlightEngineHandle | null {
  const root = document.documentElement;
  if (root.dataset.flightInit === 'true') return null;

  const pads = Array.from(document.querySelectorAll<HTMLElement>('[data-pad]'));
  if (!pads.length || typeof Element.prototype.animate !== 'function') return null;
  root.dataset.flightInit = 'true';

  const stages = Array.from(document.querySelectorAll<HTMLElement>('[data-stage]'));
  const plane = buildPlane(1);
  const body = plane.querySelector<HTMLElement>('.plane-lite__body')!;
  const shadow = plane.querySelector<HTMLElement>('.plane-lite__shadow')!;
  const svg = body.querySelector('svg')!;

  let destroyed = false;
  let currentPad: HTMLElement | null = null;
  let currentStage: HTMLElement | null = null;
  let running: Animation[] = [];
  let introEl: HTMLElement | null = null;
  let introTimer = 0;

  function setCurrentStage(stage: HTMLElement | null): void {
    if (currentStage === stage) return;
    currentStage?.classList.remove('is-current');
    currentStage = stage;
    currentStage?.classList.add('is-current');
  }

  function cancelRunning(): void {
    running.forEach((a) => a.cancel());
    running = [];
  }

  function land(pad: HTMLElement): void {
    const stage = pad.closest<HTMLElement>('[data-stage]');
    const kind = padKindOf(stage);
    const ring = pad.querySelector<HTMLElement>('.pad__ring') ?? pad;

    cancelRunning();
    currentPad?.classList.remove('is-landed');
    currentPad = pad;
    setCurrentStage(stage);
    plane.style.setProperty('--face', String(FACE[kind]));
    ring.appendChild(plane);

    const timing = { duration: LAND_MS, fill: 'backwards' as const };
    const fly = plane.animate(
      [
        { transform: `translate3d(${startOffset(kind)}, 0, 0)` },
        { transform: 'translate3d(0, 0, 0)' },
      ],
      { ...timing, easing: 'cubic-bezier(0.22, 0.7, 0.25, 1)' },
    );
    const lift = body.animate([{ translate: '0 -22px' }, { translate: '0 0' }], {
      ...timing,
      easing: 'cubic-bezier(0.4, 0, 0.6, 1)',
    });
    const tilt = svg.animate(
      [{ transform: 'rotate(-8deg)' }, { transform: 'rotate(-8deg)', offset: 0.55 }, { transform: 'rotate(0deg)' }],
      { ...timing, easing: 'ease-out' },
    );
    const ground = shadow.animate(
      [
        { opacity: 0.15, scale: '0.7' },
        { opacity: 1, scale: '1' },
      ],
      { ...timing, easing: 'ease-out' },
    );
    running = [fly, lift, tilt, ground];

    fly.finished.then(
      () => {
        if (!destroyed && currentPad === pad) pad.classList.add('is-landed');
      },
      () => {},
    );
  }

  const stageObserver = new IntersectionObserver(
    (entries) => {
      if (destroyed) return;
      const entered = entries.filter((entry) => entry.isIntersecting).pop();
      if (entered) setCurrentStage(entered.target as HTMLElement);
    },
    { rootMargin: '-25% 0px -25% 0px', threshold: 0 },
  );
  stages.forEach((stage) => stageObserver.observe(stage));

  const observer = new IntersectionObserver(
    (entries) => {
      if (destroyed) return;
      const next = entries
        .filter((entry) => entry.isIntersecting)
        .map((entry) => entry.target as HTMLElement)
        .filter((pad) => pad !== currentPad)
        .pop();
      if (next) land(next);
    },
    // Land once the pad is below the sticky header and above the lower ~40% of the screen.
    { rootMargin: '-72px 0px -40% 0px', threshold: 0 },
  );
  pads.forEach((pad) => observer.observe(pad));

  function takeoffFromLogo(): void {
    if (destroyed || currentPad || window.scrollY > 8) return;
    const logo = document.querySelector<HTMLElement>('.brand img');
    if (!logo) return;
    const r = logo.getBoundingClientRect();
    const x = r.left + r.width * 0.55;
    const y = r.top + r.height * 0.4;
    const vw = window.innerWidth;

    const el = buildPlane(1, true);
    document.body.appendChild(el);
    introEl = el;
    el.animate(
      [
        { transform: `translate3d(${x}px, ${y}px, 0) scale(0.25)`, opacity: 0 },
        {
          transform: `translate3d(${x + (vw - x) * 0.3}px, ${y + 36}px, 0) scale(1)`,
          opacity: 1,
          offset: 0.28,
        },
        { transform: `translate3d(${vw + 160}px, ${y + 10}px, 0) scale(1)`, opacity: 1 },
      ],
      { duration: INTRO_MS, easing: 'ease-in-out', fill: 'forwards' },
    ).finished.then(
      () => el.remove(),
      () => {},
    );
  }

  if (!options.interactive) {
    introTimer = window.setTimeout(takeoffFromLogo, Math.max(250, 1100 - performance.now()));
  }

  return {
    destroy() {
      if (destroyed) return;
      destroyed = true;
      stageObserver.disconnect();
      observer.disconnect();
      window.clearTimeout(introTimer);
      cancelRunning();
      plane.remove();
      introEl?.remove();
      pads.forEach((pad) => pad.classList.remove('is-landed'));
      stages.forEach((stage) => stage.classList.remove('is-current'));
      delete root.dataset.flightInit;
    },
  };
}
