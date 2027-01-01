import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { RUNWAY_LIFTOFF_T, runwayTakeoffFrame } from './flight-runway-takeoff.ts';
import type { FlightGeometry } from './flight-types.ts';

const MOCK_GEO: FlightGeometry = {
  hh: 73,
  vh: 800,
  vw: 1280,
  avail: 727,
  tops: [],
  pads: [],
  logo: { x: 60, y: 36 },
};

const PARKED = { x: 1280 * 0.62, y: 735 };

void describe('runwayTakeoffFrame', () => {
  void it('turns around in place, rolls flat along the runway for ~2/3, then lifts off leftward', () => {
    const start = runwayTakeoffFrame(MOCK_GEO, PARKED, 0);
    assert.equal(start.x, PARKED.x);
    assert.equal(start.y, PARKED.y);
    assert.equal(start.alt, 0);
    assert.equal(start.face, -1);

    let prevX = start.x;
    for (let step = 1; step <= 10; step++) {
      const t = (RUNWAY_LIFTOFF_T * step) / 10;
      const frame = runwayTakeoffFrame(MOCK_GEO, PARKED, t);
      assert.equal(frame.y, PARKED.y, `expected flat roll at t=${String(t)}`);
      assert.equal(frame.alt, 0, `expected wheels on runway at t=${String(t)}`);
      assert.ok(frame.x < prevX, `expected leftward roll at t=${String(t)}`);
      prevX = frame.x;
    }

    const liftoff = runwayTakeoffFrame(MOCK_GEO, PARKED, RUNWAY_LIFTOFF_T);
    assert.ok(liftoff.x <= MOCK_GEO.vw * 0.25, 'expected liftoff near left end after ~2/3 runway roll');

    let prevY = liftoff.y;
    for (let step = 1; step <= 5; step++) {
      const t = RUNWAY_LIFTOFF_T + ((0.92 - RUNWAY_LIFTOFF_T) * step) / 5;
      const climb = runwayTakeoffFrame(MOCK_GEO, PARKED, t);
      assert.ok(climb.y < prevY, `expected climb upward at t=${String(t)}`);
      assert.ok(climb.x < prevX, `expected leftward climb at t=${String(t)}`);
      assert.ok(climb.alt > 0, `expected positive altitude at t=${String(t)}`);
      assert.ok(climb.tilt < 0, `expected nose-up pitch at t=${String(t)}`);
      prevX = climb.x;
      prevY = climb.y;
    }

    const end = runwayTakeoffFrame(MOCK_GEO, PARKED, 1);
    assert.equal(end.x, -180);
    assert.equal(end.alt, 1);
  });
});
