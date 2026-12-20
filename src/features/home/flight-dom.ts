import { turnStep } from './flight-clock';
import { railCounter, railLabel } from './flight-sync-logic';
import { PLANE_SVG } from './plane-svg';
import type { FlightDom } from './flight-dom.types';
import type { FlightState } from './flight-types';

function ensureContainer(
  selector: string,
  tag: 'div' | 'nav',
  className: string,
  ariaAttr: [string, string],
): HTMLElement {
  let node = document.querySelector<HTMLElement>(selector);
  if (!node) {
    node = document.createElement(tag);
    node.className = className;
    node.setAttribute(ariaAttr[0], ariaAttr[1]);
    document.body.appendChild(node);
  }
  return node;
}

export function createFlightDom(
  sections: HTMLElement[],
  onDotClick: (index: number) => void,
  signal: AbortSignal,
): FlightDom {
  const plane = ensureContainer('.plane', 'div', 'plane', ['aria-hidden', 'true']);
  plane.innerHTML = `<div class="plane__shadow">${PLANE_SVG}</div><div class="plane__body">${PLANE_SVG}</div>`;
  const planeBody = plane.querySelector<HTMLElement>('.plane__body') ?? document.createElement('div');
  const planeShadow = plane.querySelector<HTMLElement>('.plane__shadow') ?? document.createElement('div');

  const veil = ensureContainer('.zoomveil', 'div', 'zoomveil', ['aria-hidden', 'true']);
  const rail = ensureContainer('.rail', 'nav', 'rail', ['aria-label', 'Các chặng trên trang']);
  rail.innerHTML = '';

  const railDots = sections.map((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rail__dot';
    const label = s.getAttribute('data-stage') || `Chặng ${String(i + 1)}`;
    b.setAttribute('aria-label', railLabel(i, sections.length, label));
    b.title = label;
    b.addEventListener(
      'click',
      () => {
        onDotClick(i);
      },
      { signal },
    );
    rail.appendChild(b);
    return b;
  });

  const railCount = document.createElement('span');
  railCount.className = 'rail__count';
  railCount.setAttribute('aria-hidden', 'true');
  rail.appendChild(railCount);

  return { plane, planeBody, planeShadow, veil, rail, railDots, railCount };
}

/** Marks stop `i` on the rail: only its dot is current, and the counter says "3/8" (D-27). */
export function markRail(dom: FlightDom, i: number): void {
  dom.railDots.forEach((d, k) => {
    if (k === i) d.setAttribute('aria-current', 'true');
    else d.removeAttribute('aria-current');
  });
  dom.railCount.textContent = railCounter(i, dom.railDots.length);
}

/**
 * Docks the plane into the ring of `pad` (D-05): CSS keeps it on the centre of the ring, whatever the
 * layout does. With no pad it goes back to `body`, where a flying plane is `position: fixed`.
 */
export function syncDock(dom: FlightDom, pad: HTMLElement | null): void {
  const { plane } = dom;
  const ring = pad ? (pad.querySelector<HTMLElement>('.pad__ring') ?? pad) : null;
  if (!ring) {
    if (plane.classList.contains('is-docked')) {
      document.body.appendChild(plane);
      plane.classList.remove('is-docked');
    }
    return;
  }
  if (plane.parentElement !== ring) ring.appendChild(plane);
  plane.classList.add('is-docked');
}

export function drawPlane(
  dom: FlightDom,
  F: FlightState,
  dtSec: number,
  x: number,
  y: number,
  alt: number,
  face: number,
  tilt: number,
  small: boolean,
  vis = 1,
  zoom = 1,
): void {
  F.faceS = turnStep(F.faceS, face, dtSec);
  const fs = Math.abs(F.faceS) < 0.08 ? 0.08 * Math.sign(F.faceS || face) : F.faceS;
  F.pos = { x, y, alt, face, vis, zoom };
  const sc = (1 + alt * 0.14) * zoom;
  const docked = dom.plane.classList.contains('is-docked');
  dom.plane.style.opacity = docked ? '1' : String(vis);
  dom.plane.style.transform = docked ? '' : `translate3d(${String(x)}px, ${String(y)}px, 0)`;
  dom.planeBody.style.transform =
    `translate(-56%, -84%) scaleX(${fs.toFixed(3)}) ` + `rotate(${tilt.toFixed(2)}deg) scale(${String(sc)})`;
  const so = 10 + alt * (small ? 22 : 36);
  dom.planeShadow.style.transform =
    `translate(-56%, calc(-84% + ${String(so)}px)) scaleX(${fs.toFixed(3)}) ` +
    `rotate(${tilt.toFixed(2)}deg) scale(${String((1 - alt * 0.12) * zoom)}) scaleY(.5)`;
  const hideShadow = zoom > 1.6;
  dom.planeShadow.style.opacity = String(hideShadow ? 0 : Number((0.22 - alt * 0.12).toFixed(3)));
  dom.planeShadow.style.visibility = hideShadow ? 'hidden' : 'visible';
  dom.plane.classList.toggle('is-flying', F.mode !== 'parked');
}

export function hidePlaneElements(dom: FlightDom, F: FlightState): void {
  syncDock(dom, null);
  dom.plane.style.opacity = '0';
  dom.plane.classList.remove('is-flying');
  F.pos = { x: 0, y: 0, vis: 0, face: F.faceS >= 0 ? 1 : -1 };
}

export function applyVeil(dom: FlightDom, opacity: number): void {
  dom.veil.style.opacity = String(opacity);
  dom.veil.classList.toggle('is-veiling', opacity > 0);
}
