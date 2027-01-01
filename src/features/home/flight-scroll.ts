export const EDGE_PX = 2;
export const KEY_STEP = 0.8;

export interface ScrollBox {
  top: number;
  height: number;
  client: number;
}

export type GestureRoute = 'command' | 'inner';

export const isLong = (box: ScrollBox): boolean => box.height - box.client > EDGE_PX;

function room(box: ScrollBox, dir: 1 | -1): number {
  return dir > 0 ? box.height - box.client - box.top : box.top;
}

export function atEdge(box: ScrollBox, dir: 1 | -1): boolean {
  return !isLong(box) || room(box, dir) <= EDGE_PX;
}

export function routeGesture(box: ScrollBox | null, dir: 1 | -1, busy: boolean): GestureRoute {
  if (busy || !box) return 'command';
  return atEdge(box, dir) ? 'command' : 'inner';
}

export function keyStepTarget(box: ScrollBox, dir: 1 | -1, visible: number): number {
  const max = Math.max(0, box.height - box.client);
  const to = box.top + dir * visible * KEY_STEP;
  return Math.max(0, Math.min(max, to));
}
