import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  arrivalStop,
  chooseStop,
  isBrowserMove,
  isSettled,
  needsRecord,
  noMoves,
  railCounter,
  railLabel,
  shiftToSee,
  stageAtMiddle,
  storedStop,
  withoutSuperseded,
  withStop,
  writtenTop,
} from './flight-sync-logic.ts';

const view = { atMax: false, middle: 3, last: 8 };

await describe('FT-phongpx-v0.0.0.1-14 the browser moves the page (D-25)', async () => {
  await it('a difference of more than 1 px from the written position is a browser move', () => {
    assert.equal(isBrowserMove(500, 500), false);
    assert.equal(isBrowserMove(500, 501), false);
    assert.equal(isBrowserMove(500, 498.5), true);
    assert.equal(isBrowserMove(500, 520), true);
  });

  await it('is not a move when a shorter page clamped the position to its end', () => {
    assert.equal(isBrowserMove(5232, 4291, 4291), false);
    assert.equal(isBrowserMove(5232, 4290.5, 4291), false);
    assert.equal(isBrowserMove(5232, 4000, 4291), true);
    assert.equal(isBrowserMove(5232, 5232, 6000), false);
    assert.equal(isBrowserMove(5232, 4291, 6000), true);
  });

  await it('chooses where the focus moved, then the last stop at the maximum scroll, then the middle', () => {
    assert.equal(chooseStop({ ...noMoves(), focus: 5, scrolled: true }, { ...view, atMax: true }), 5);
    assert.equal(chooseStop({ ...noMoves(), scrolled: true }, { ...view, atMax: true }), 8);
    assert.equal(chooseStop({ ...noMoves(), scrolled: true }, view), 3);
    assert.equal(chooseStop(noMoves(), { ...view, atMax: true }), null);
  });

  await it('a history move wins over a hash, a hash over the focus', () => {
    assert.equal(chooseStop({ ...noMoves(), history: 2, hash: 6, focus: 4 }, view), 2);
    assert.equal(chooseStop({ ...noMoves(), hash: 6, focus: 4, scrolled: true }, view), 6);
    assert.equal(chooseStop({ ...noMoves(), history: 0 }, view), 0);
  });

  await it('the stage at the middle is the last whose top is at or above it', () => {
    const tops = [0, 700, 1400, 2100];
    assert.equal(stageAtMiddle(tops, 0, 700), 0);
    assert.equal(stageAtMiddle(tops, 400, 700), 1);
    assert.equal(stageAtMiddle(tops, 1100, 700), 2);
    assert.equal(stageAtMiddle(tops, 9999, 700), 3);
  });

  await it('waits for 100 ms without events and for the pointer to go up', () => {
    const t = { now: 1000, lastEvent: 950, firstEvent: 900, pointerDown: false };
    assert.equal(isSettled(t), false);
    assert.equal(isSettled({ ...t, now: 1050 }), true);
    assert.equal(isSettled({ ...t, now: 1050, pointerDown: true }), false);
    assert.equal(isSettled({ ...t, now: 4000, lastEvent: 3000, pointerDown: true }), true);
  });
});

await describe('FT-phongpx-v0.0.0.1-14 history.state is merged, never overwritten (D-26)', async () => {
  await it('keeps what is in the state', () => {
    assert.deepEqual(withStop({ idx: 4, key: 'a' }, 6), { idx: 4, key: 'a', ldvStop: 6 });
    assert.deepEqual(withStop(null, 2), { ldvStop: 2 });
    assert.deepEqual(withStop('text', 2), { ldvStop: 2 });
    assert.deepEqual(withStop([1], 2), { ldvStop: 2 });
  });

  await it('reads a stored stop only when it is one of the stops', () => {
    assert.equal(storedStop({ ldvStop: 5 }, 9), 5);
    assert.equal(storedStop({ ldvStop: 0 }, 9), 0);
    assert.equal(storedStop({ ldvStop: 9 }, 9), null);
    assert.equal(storedStop({ ldvStop: -1 }, 9), null);
    assert.equal(storedStop({ ldvStop: 2.5 }, 9), null);
    assert.equal(storedStop({ ldvStop: '3' }, 9), null);
    assert.equal(storedStop(null, 9), null);
  });
});

await describe('FT-phongpx-v0.0.0.1-14 a focused element ends up visible', async () => {
  await it('moves by what hides it behind the header or the contact bar', () => {
    assert.equal(shiftToSee({ top: 100, bottom: 160 }, 72, 700), 0);
    assert.equal(shiftToSee({ top: 40, bottom: 100 }, 72, 700), -32);
    assert.equal(shiftToSee({ top: 660, bottom: 730 }, 72, 700), 30);
    assert.equal(shiftToSee({ top: 50, bottom: 900 }, 72, 700), -22);
  });
});

await describe('FT-phongpx-v0.0.0.1-15 the words of the rail (D-27)', async () => {
  await it('names a dot by number and name, and the counter says where we are', () => {
    assert.equal(railLabel(2, 8, 'Phương pháp'), 'Chặng 03 trên 8: Phương pháp');
    assert.equal(railLabel(7, 8, 'Bãi đáp'), 'Chặng 08 trên 8: Bãi đáp');
    assert.equal(railCounter(2, 8), '3/8');
    assert.equal(railCounter(0, 8), '1/8');
  });
});

await describe('FT-phongpx-v0.0.0.1-14 the written position is what the director meant (D-26)', async () => {
  await it('is the position asked for, clamped to the page, not what the browser reports', () => {
    assert.equal(writtenTop(0, 5000), 0);
    assert.equal(writtenTop(1432.4, 5000), 1432.4);
    assert.equal(writtenTop(6000, 5383), 5383);
    assert.equal(writtenTop(-5, 5383), 0);
    assert.equal(writtenTop(10, -3), 0);
  });
  await it('a text fragment that scrolled the page where a write did not take effect is a browser move', () => {
    assert.equal(isBrowserMove(writtenTop(0, 5383), 3660), true);
    assert.equal(isBrowserMove(writtenTop(1432.4, 5383), 1432), false);
  });
});

await describe('FT-phongpx-v0.0.0.1-14 arrival by a text fragment (D-26)', async () => {
  await it('the scene scrolled inside wins, then the stage at the middle of a scrolled page, else nothing', () => {
    const tops = [0, 700, 1400, 2100];
    assert.equal(arrivalStop([0, 0, 260, 0], 2563, tops, 600), 2);
    assert.equal(arrivalStop([0, 0, 0, 0], 1500, tops, 600), 2);
    assert.equal(arrivalStop([0, 0, 0, 0], 0.5, tops, 600), null);
    assert.equal(arrivalStop([0, 1, 0, 0], 0, tops, 600), null);
  });
});

await describe('review CR-01 a command that flew supersedes a focus noted before it', async () => {
  await it('drops the focus move when a flight was started since', () => {
    const m = { ...noMoves(), focus: 3, scrolled: true };
    assert.deepEqual(withoutSuperseded(m, true), { ...noMoves(), focus: null, scrolled: true });
  });
  await it('keeps the focus move when no command ran', () => {
    const m = { ...noMoves(), focus: 3 };
    assert.deepEqual(withoutSuperseded(m, false), m);
  });
  await it('keeps the history and hash moves of the browser', () => {
    const m = { ...noMoves(), history: 2, hash: 4, focus: 1 };
    assert.deepEqual(withoutSuperseded(m, true), { ...m, focus: null });
  });
});

await describe('review CR-20 each history entry records its own stop', async () => {
  await it('asks for a record on a new entry that has no state', () => {
    assert.equal(needsRecord(null, 7, 9), true);
  });
  await it('does not write again what the entry already holds', () => {
    assert.equal(needsRecord({ ldvStop: 7 }, 7, 9), false);
  });
  await it('writes when the entry holds another stop', () => {
    assert.equal(needsRecord({ ldvStop: 2 }, 7, 9), true);
  });
});
