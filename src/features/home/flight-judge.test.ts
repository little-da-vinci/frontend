import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createFxLevel, createTransitionMeter, MIN_FRAMES, type FxStorage } from './flight-fx.ts';
import { beginJudging, endJudging, judgeFrame } from './flight-judge.ts';

/** The runtime's judging parts: a real meter and level state, with a storage that keeps nothing. */
function fakeRuntime() {
  const storage: FxStorage = { getItem: () => null, setItem: () => undefined };
  return { meter: createTransitionMeter(), fx: createFxLevel('', () => storage) };
}

/** `MIN_FRAMES * 2` frames of 40 ms: slow enough to be judged slow, if it is judged at all. */
function slowFrames(rt: ReturnType<typeof fakeRuntime>, hidden = false): void {
  for (let i = 0; i <= MIN_FRAMES * 2; i++) judgeFrame(rt.meter, hidden, i * 40);
}

await describe('FT-phongpx-v0.0.0.1-05 which transitions are judged (D-08)', async () => {
  await it('FT-phongpx-v0.0.0.1-05 a slow flight of the visitor switches the level to lite', () => {
    const rt = fakeRuntime();
    beginJudging(rt.meter, false);
    slowFrames(rt);
    assert.equal(endJudging(rt.meter, rt.fx), 'lite');
    assert.equal(rt.fx.level(), 'lite');
  });

  await it('FT-phongpx-v0.0.0.1-05 a landing at load or after a browser move is not judged', () => {
    const rt = fakeRuntime();
    beginJudging(rt.meter, true);
    slowFrames(rt);
    assert.equal(endJudging(rt.meter, rt.fx), null);
    assert.equal(rt.fx.level(), 'full');
  });

  await it('FT-phongpx-v0.0.0.1-05 a transition with a hidden tab in it is not judged', () => {
    const rt = fakeRuntime();
    beginJudging(rt.meter, false);
    slowFrames(rt, true);
    assert.equal(endJudging(rt.meter, rt.fx), null);
    assert.equal(rt.fx.level(), 'full');
  });

  await it('a hidden frame in the middle spoils the whole transition', () => {
    const rt = fakeRuntime();
    beginJudging(rt.meter, false);
    for (let i = 0; i < MIN_FRAMES * 2; i++) judgeFrame(rt.meter, i === 5, i * 40);
    assert.equal(endJudging(rt.meter, rt.fx), null);
  });
});
