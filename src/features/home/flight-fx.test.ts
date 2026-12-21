import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createFxLevel,
  createTransitionMeter,
  forcedLevel,
  FX_KEY,
  isSlowTransition,
  type FxStorage,
} from './flight-fx.ts';

const frames = (slow: number, total: number) => [
  ...Array<number>(slow).fill(40),
  ...Array<number>(total - slow).fill(16.7),
];

function memoryStorage(initial: Record<string, string> = {}): FxStorage & { data: Record<string, string> } {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => data[k] ?? null,
    setItem: (k, v) => {
      data[k] = v;
    },
  };
}

await describe('FT-phongpx-v0.0.0.1-05 a slow transition selects the lite level', async () => {
  await it('FT-phongpx-v0.0.0.1-05 12 slow frames out of 100 switch to lite', () => {
    const fx = createFxLevel('', () => memoryStorage());
    assert.equal(fx.record(frames(12, 100)), 'lite');
  });

  await it('FT-phongpx-v0.0.0.1-05 10 slow frames out of 100 do not switch', () => {
    const fx = createFxLevel('', () => memoryStorage());
    assert.equal(fx.record(frames(10, 100)), 'full');
  });

  await it('FT-phongpx-v0.0.0.1-05 a smooth first transition does not hide a slow third one', () => {
    const fx = createFxLevel('', () => memoryStorage());
    assert.equal(fx.record(frames(0, 80)), 'full');
    assert.equal(fx.record(frames(0, 100)), 'full');
    assert.equal(fx.record(frames(27, 100)), 'lite');
  });

  await it('FT-phongpx-v0.0.0.1-05 the level never goes back up, also after a reload', () => {
    const store = memoryStorage();
    const fx = createFxLevel('', () => store);
    fx.record(frames(12, 100));
    for (let i = 0; i < 5; i++) assert.equal(fx.record(frames(0, 100)), 'lite');
    assert.equal(store.data[FX_KEY], 'lite');
    assert.equal(createFxLevel('', () => store).level(), 'lite');
  });

  await it('FT-phongpx-v0.0.0.1-05 ?fx=full wins over a kept lite and ignores slow frames', () => {
    const store = memoryStorage({ [FX_KEY]: 'lite' });
    const fx = createFxLevel('?fx=full', () => store);
    assert.equal(fx.level(), 'full');
    assert.equal(fx.record(frames(27, 100)), 'full');
    assert.equal(store.data[FX_KEY], 'lite');
  });

  await it('FT-phongpx-v0.0.0.1-05 ?fx=lite wins over a kept full and writes nothing', () => {
    const store = memoryStorage();
    const fx = createFxLevel('?fx=lite', () => store);
    assert.equal(fx.record(frames(0, 100)), 'lite');
    assert.deepEqual(store.data, {});
  });

  await it('FT-phongpx-v0.0.0.1-05 an unknown ?fx= value is ignored', () => {
    assert.equal(forcedLevel('?fx=ultra'), null);
    assert.equal(createFxLevel('?fx=ultra', () => memoryStorage()).level(), 'full');
  });

  await it('keeps the level in memory when storage is refused', () => {
    const refused = () => {
      throw new Error('denied');
    };
    const fx = createFxLevel('', () => ({ getItem: refused, setItem: refused }));
    assert.equal(fx.level(), 'full');
    assert.equal(fx.record(frames(30, 100)), 'lite');
    assert.equal(fx.level(), 'lite');
    assert.equal(createFxLevel('', () => null).level(), 'full');
  });

  await it('a transition with too few frames says nothing', () => {
    assert.equal(isSlowTransition(frames(5, 5)), false);
  });
});

await describe('transition meter', async () => {
  await it('records the durations between frames of a transition', () => {
    const m = createTransitionMeter();
    m.start();
    [0, 16, 32, 72].forEach((t) => {
      m.frame(t);
    });
    assert.deepEqual(m.finish(), [16, 16, 40]);
  });

  await it('ignores frames outside a transition and discards a hidden tab', () => {
    const m = createTransitionMeter();
    m.frame(0);
    m.frame(16);
    assert.equal(m.finish(), null);
    m.start();
    m.frame(0);
    m.frame(16);
    m.discard();
    assert.equal(m.finish(), null);
    m.start();
    m.frame(0);
    m.frame(16);
    assert.deepEqual(m.finish(), [16]);
  });
});
