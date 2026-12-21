import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { frame, padA, padB } from './flight-timeline.fixtures.ts';
import type { PlanInput } from './flight-timeline.ts';
import { CUT_IN, CUT_OUT, ZOOM_MAX } from './flight-timing.ts';

await describe('FT-phongpx-v0.0.0.1-12 stage 04', async () => {
  const cab = (over: Partial<PlanInput>, p: number) =>
    frame({ kind: 'cabin-in', to: null, toTop: 2700, ...over }, p);
  const out = (over: Partial<PlanInput>, p: number) =>
    frame({ kind: 'cabin-out', from: null, fromTop: 2700, toTop: 3600, ...over }, p);

  await it('going in: the veil is opaque at the cut and the page jumps there', () => {
    for (const level of ['full', 'lite'] as const) {
      const before = cab({ level }, CUT_IN - 1e-6);
      const at = cab({ level }, CUT_IN);
      assert.equal(before.page, 900);
      assert.equal(at.page, 2700);
      assert.ok(at.veil >= 0.999999, `${level} ${String(at.veil)}`);
      assert.ok(before.veil >= 0.999);
      assert.equal(at.current, 'to');
      assert.equal(before.current, 'from');
    }
  });

  await it('going in: the end is fully visible and clean', () => {
    const end = cab({}, 1);
    assert.equal(end.veil, 0);
    assert.equal(end.plane, null);
    assert.equal(end.page, 2700);
    assert.equal(cab({}, 0.7).cabin, 'arrive');
    assert.equal(end.cabin, null);
  });

  await it('going in at full zooms the plane; lite has no zoom, the plane fades where it stands', () => {
    const full = cab({}, 0.49).plane;
    assert.ok(full && full.zoom > 5 && full.zoom <= ZOOM_MAX);
    const first = cab({}, 0).plane;
    assert.ok(first && first.x === padA.x && first.y === padA.y && first.zoom === 1);
    for (let p = 0; p < 1; p += 0.02) {
      const l = cab({ level: 'lite' }, p).plane;
      if (!l) continue;
      assert.equal(l.zoom, 1);
      assert.equal(l.x, padA.x);
      assert.equal(l.y, padA.y);
    }
    assert.equal(cab({ level: 'lite' }, 0.45).plane, null);
  });

  await it('going out: the veil is opaque at the cut, the page jumps, the plane lands', () => {
    for (const level of ['full', 'lite'] as const) {
      const before = out({ level }, CUT_OUT - 1e-6);
      const at = out({ level }, CUT_OUT);
      assert.equal(before.page, 2700);
      assert.equal(at.page, 3600);
      assert.ok(at.veil >= 0.999999);
      assert.equal(before.plane, null);
      assert.equal(before.cabin, 'leave');
      const end = out({ level }, 1);
      assert.ok(end.plane);
      assert.equal(end.plane.x, padB.x);
      assert.equal(end.plane.y, padB.y);
      assert.equal(end.plane.zoom, 1);
      assert.equal(end.veil, 0);
      assert.equal(end.cabin, null);
    }
  });

  await it('going out at lite has no zoom at any moment', () => {
    for (let p = CUT_OUT; p <= 1; p += 0.02) {
      const pl = out({ level: 'lite' }, p).plane;
      if (pl) assert.equal(pl.zoom, 1);
    }
    const full = out({}, CUT_OUT + 0.01).plane;
    assert.ok(full && full.zoom > 4);
  });
});
