import type { FlightGeometry, PadGeo, ParkKind, Point } from './flight-types.ts';

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));
export const easeIn = (t: number): number => t * t;
export const easeOut = (t: number): number => 1 - (1 - t) * (1 - t);
export const easeInOut = (t: number): number => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export function bez(P: [Point, Point, Point, Point], t: number): Point {
  const u = 1 - t;
  return {
    x: u * u * u * P[0].x + 3 * u * u * t * P[1].x + 3 * u * t * t * P[2].x + t * t * t * P[3].x,
    y: u * u * u * P[0].y + 3 * u * u * t * P[1].y + 3 * u * t * t * P[2].y + t * t * t * P[3].y,
  };
}

export function bezD(P: [Point, Point, Point, Point], t: number): Point {
  const u = 1 - t;
  return {
    x: 3 * u * u * (P[1].x - P[0].x) + 6 * u * t * (P[2].x - P[1].x) + 3 * t * t * (P[3].x - P[2].x),
    y: 3 * u * u * (P[1].y - P[0].y) + 6 * u * t * (P[2].y - P[1].y) + 3 * t * t * (P[3].y - P[2].y),
  };
}

export const tiltOf = (d: Point): number =>
  clamp(((Math.atan2(d.y, Math.abs(d.x) + 1e-3) * 180) / Math.PI) * 0.55, -20, 20);

export function parkOf(sections: HTMLElement[], i: number): ParkKind {
  const raw = sections[i]?.getAttribute('data-park');
  if (raw === 'logo' || raw === 'tr' || raw === 'tl' || raw === 'cabin' || raw === 'runway') {
    return raw;
  }
  return 'tr';
}

/** How far the scene of a stage is scrolled inside: positions are measured as if it were 0 (D-23). */
export function innerScrollOf(section: Element): number {
  return section.closest<HTMLElement>('.scene')?.scrollTop ?? 0;
}

export function computeGeometry(sections: HTMLElement[], header: HTMLElement | null): FlightGeometry {
  const sy = window.scrollY;
  const hr = header ? header.getBoundingClientRect() : null;
  const hh = hr ? hr.height : 0;
  const headerOffset = hr && hr.top < 0 ? hr.top : 0;
  const vh = window.innerHeight;
  const tops = sections.map((s) => s.getBoundingClientRect().top + sy + innerScrollOf(s) - hh);
  // Stop 0 rests at 0, where the brand line shows (D-19).
  if (tops.length) tops[0] = 0;
  const pads: (PadGeo | null)[] = sections.map((s) => {
    const p = s.querySelector<HTMLElement>('[data-pad]');
    if (!p) return null;
    const target = p.querySelector<HTMLElement>('.pad__ring') || p;
    const r = target.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 + sy + innerScrollOf(s), el: p };
  });
  const lg = document.querySelector<HTMLElement>('.brand img');
  const lr = lg ? lg.getBoundingClientRect() : null;
  const logo = lr
    ? { x: lr.left + lr.width * 0.55, y: lr.top - headerOffset + lr.height * 0.4 }
    : { x: 60, y: 36 };
  return { hh, vh, vw: window.innerWidth, avail: vh - hh, tops, pads, logo };
}

export function viewIndex(G: FlightGeometry, sy: number, count: number): number {
  const mid = sy + G.avail / 2;
  let k = 0;
  G.tops.forEach((t, i) => {
    if (t <= mid) k = i;
  });
  const maxScroll = document.documentElement.scrollHeight - G.vh;
  if (sy >= maxScroll - 2) {
    for (let i = count - 1; i > k; i--) {
      if (G.tops[i] <= sy + G.avail - 40) {
        k = i;
        break;
      }
    }
  }
  return k;
}
