import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { resizeAction, stopMoved } from './flight-resize.ts';

const geo = (top: number, pad: { x: number; y: number } | null) =>
  ({
    hh: 73,
    vh: 900,
    vw: 1600,
    avail: 827,
    tops: [0, top],
    pads: [null, pad ? { ...pad, el: null } : null],
    logo: { x: 0, y: 0 },
  }) as never;

await describe('stopMoved', async () => {
  await it('is false when nothing shifted', () => {
    assert.equal(stopMoved(geo(900, { x: 100, y: 950 }), geo(900, { x: 100, y: 950 }), 1), false);
  });
  await it('tolerates a shift of 1px, as an address bar does', () => {
    assert.equal(stopMoved(geo(900, { x: 100, y: 950 }), geo(901, { x: 100.5, y: 951 }), 1), false);
  });
  await it('is true when the stage moved by more than 1px', () => {
    assert.equal(stopMoved(geo(900, null), geo(902, null), 1), true);
  });
  await it('is true when the pad moved by more than 1px', () => {
    assert.equal(stopMoved(geo(900, { x: 100, y: 950 }), geo(900, { x: 100, y: 960 }), 1), true);
    assert.equal(stopMoved(geo(900, { x: 100, y: 950 }), geo(900, { x: 90, y: 950 }), 1), true);
  });
});

await describe('resizeAction', async () => {
  await it('does nothing when the stop did not move', () => {
    assert.equal(resizeAction('parked', false), 'none');
    assert.equal(resizeAction('flying', false), 'none');
  });
  await it('aligns a parked plane', () => {
    assert.equal(resizeAction('parked', true), 'align');
  });
  await it('ends any flight whose stop moved', () => {
    assert.equal(resizeAction('flying', true), 'finish');
  });
  await it('review CR-04 aligns a plane parked at the end when the footer changed the maximum scroll', () => {
    assert.equal(resizeAction('parked', false, { off: true }), 'align');
  });
  await it('review CR-04 leaves a resize during the end slide to the slide', () => {
    assert.equal(resizeAction('parked', true, { sliding: true }), 'none');
    assert.equal(resizeAction('parked', false, { sliding: true, off: true }), 'none');
  });
  await it('review CR-04 does not touch a flight because the end is off', () => {
    assert.equal(resizeAction('flying', false, { off: true }), 'none');
  });
});
