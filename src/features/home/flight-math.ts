import {
  FACE_DIR,
  type FlightGeometry,
  type HomeTarget,
  type PadGeo,
  type ParkKind,
  type Point,
} from './flight-types.ts';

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

export function computeGeometry(sections: HTMLElement[], header: HTMLElement | null): FlightGeometry {
  const sy = window.scrollY;
  const hr = header ? header.getBoundingClientRect() : null;
  const hh = hr ? hr.height : 0;
  const headerOffset = hr && hr.top < 0 ? hr.top : 0;
  const vh = window.innerHeight;
  const tops = sections.map((s) => s.getBoundingClientRect().top + sy - hh);
  const pads: (PadGeo | null)[] = sections.map((s) => {
    const p = s.querySelector<HTMLElement>('[data-pad]');
    if (!p) return null;
    const target = p.querySelector<HTMLElement>('.pad__ring') || p;
    const r = target.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 + sy, el: p };
  });
  const lg = document.querySelector<HTMLElement>('.brand img');
  const lr = lg ? lg.getBoundingClientRect() : null;
  const logo = lr
    ? { x: lr.left + lr.width * 0.55, y: lr.top - headerOffset + lr.height * 0.4 }
    : { x: 60, y: 36 };
  return { hh, vh, vw: window.innerWidth, avail: vh - hh, tops, pads, logo };
}

export function takeoffPath(
  G: FlightGeometry,
  S: Point,
  side: 'left' | 'right',
): [Point, Point, Point, Point] {
  const dir = side === 'right' ? 1 : -1;
  const exitX = side === 'right' ? G.vw + 160 : -160;
  const dist = Math.abs(exitX - S.x);
  const A = clamp(Math.min(G.vh * 0.36, G.vh - 90 - S.y), 50, 300);
  return [
    { x: S.x, y: S.y },
    { x: S.x + dir * dist * 0.3, y: S.y + A },
    { x: S.x + dir * dist * 0.66, y: S.y + A * 0.95 },
    { x: exitX, y: S.y - G.vh * 0.05 },
  ];
}

export function landingPath(
  G: FlightGeometry,
  E: Point,
  type: ParkKind,
  side: 'left' | 'right',
): [Point, Point, Point, Point] {
  const dir = side === 'left' ? 1 : -1;
  const startX = side === 'left' ? -160 : G.vw + 160;
  const dist = Math.abs(E.x - startX);
  if (type === 'runway') {
    const y0 = Math.max(G.hh + 60, E.y - G.vh * 0.5);
    return [
      { x: startX, y: y0 },
      { x: startX + dir * dist * 0.35, y: y0 + 10 },
      { x: E.x - dir * dist * 0.35, y: E.y - 6 },
      { x: E.x, y: E.y },
    ];
  }
  const y0 = clamp(E.y - 10, G.hh + 30, G.vh - 140);
  const A = clamp(Math.min(G.vh * 0.2, G.vh - 100 - E.y), 40, 170);
  return [
    { x: startX, y: y0 },
    { x: startX + dir * dist * 0.35, y: y0 + A },
    { x: E.x - dir * dist * 0.3, y: E.y + A * 0.85 },
    { x: E.x, y: E.y },
  ];
}

export function homeTarget(
  G: FlightGeometry,
  sections: HTMLElement[],
  k: number,
  sy: number,
): HomeTarget | null {
  const t = parkOf(sections, k);
  if (t === 'logo') return { x: G.logo.x, y: G.logo.y, vis: 0, face: 1, hidden: true };
  if (t === 'cabin') return { x: G.vw / 2, y: G.vh / 2, vis: 0, face: 1, hidden: true };
  const p = G.pads[k];
  if (!p) return null;
  const y = p.y - sy;
  const vis = clamp((y - G.hh + 10) / 40, 0, 1) * clamp((G.vh + 30 - y) / 40, 0, 1);
  return { x: p.x, y, vis, face: FACE_DIR[t] };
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

export function currentIndex(G: FlightGeometry, sy: number): number {
  let k = 0;
  G.tops.forEach((t, i) => {
    if (t <= sy + 4) k = i;
  });
  return k;
}
