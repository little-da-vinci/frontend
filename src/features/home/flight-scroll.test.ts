import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { atEdge, EDGE_PX, isLong, keyStepTarget, routeGesture, type ScrollBox } from './flight-scroll.ts';

const box = (top: number, height: number, client: number): ScrollBox => ({ top, height, client });

await describe('FT-phongpx-v0.0.0.1-13 long stages scroll inside (D-24)', async () => {
  await it('a stage is long only with more than 2 px of overflow', () => {
    assert.equal(isLong(box(0, 700, 700)), false);
    assert.equal(isLong(box(0, 701, 700)), false);
    assert.equal(isLong(box(0, 702, 700)), false);
    assert.equal(isLong(box(0, 703, 700)), true);
    assert.equal(EDGE_PX, 2);
  });

  await it('a stage that is not long is at its edge in both directions', () => {
    assert.equal(atEdge(box(0, 701, 700), 1), true);
    assert.equal(atEdge(box(0, 701, 700), -1), true);
  });

  await it('a long stage is at an edge only within 2 px of it, in that direction', () => {
    const start = box(0, 1500, 700);
    assert.equal(atEdge(start, -1), true);
    assert.equal(atEdge(start, 1), false);
    const middle = box(300, 1500, 700);
    assert.equal(atEdge(middle, -1), false);
    assert.equal(atEdge(middle, 1), false);
    const end = box(799, 1500, 700);
    assert.equal(atEdge(end, 1), true);
    assert.equal(atEdge(end, -1), false);
    assert.equal(atEdge(box(2, 1500, 700), -1), true);
    assert.equal(atEdge(box(3, 1500, 700), -1), false);
    assert.equal(atEdge(box(798, 1500, 700), 1), true);
    assert.equal(atEdge(box(797.5, 1500, 700), 1), false);
  });

  await it('a gesture inside a long stage scrolls it; at the edge in its direction it gives a command', () => {
    const middle = box(300, 1500, 700);
    assert.equal(routeGesture(middle, 1, false), 'inner');
    assert.equal(routeGesture(middle, -1, false), 'inner');
    const end = box(800, 1500, 700);
    assert.equal(routeGesture(end, 1, false), 'command');
    assert.equal(routeGesture(end, -1, false), 'inner');
    const start = box(0, 1500, 700);
    assert.equal(routeGesture(start, -1, false), 'command');
    assert.equal(routeGesture(start, 1, false), 'inner');
  });

  await it('a stage that fits always gives commands', () => {
    assert.equal(routeGesture(box(0, 700, 700), 1, false), 'command');
    assert.equal(routeGesture(box(0, 700, 700), -1, false), 'command');
    assert.equal(routeGesture(null, 1, false), 'command');
  });

  await it('during a flight every gesture is a command for the slot', () => {
    assert.equal(routeGesture(box(300, 1500, 700), 1, true), 'command');
  });

  await it('a key moves 80% of the visible height, up to the edge', () => {
    const start = box(0, 1500, 500);
    assert.equal(keyStepTarget(start, 1, 500), 400);
    assert.equal(keyStepTarget(box(400, 1500, 500), 1, 500), 800);
    assert.equal(keyStepTarget(box(800, 1500, 500), 1, 500), 1000);
    assert.equal(keyStepTarget(box(800, 1500, 500), -1, 500), 400);
    assert.equal(keyStepTarget(box(100, 1500, 500), -1, 500), 0);
  });

  await it('the last press reaches the edge, and the next one is at it', () => {
    let b = box(0, 1500, 500);
    let presses = 0;
    while (!atEdge(b, 1)) {
      b = { ...b, top: keyStepTarget(b, 1, 500) };
      presses++;
      assert.ok(presses < 20);
    }
    assert.equal(b.top, 1000);
    assert.equal(presses, 3);
  });
});
