import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createWheelGesture, swipeDirection, wheelPixels, type WheelDirection } from './flight-gesture.ts';

/** Feeds `(time, deltaY)` pairs and returns the commands given, as directions. */
function run(events: [number, number][], gesture = createWheelGesture()): WheelDirection[] {
  const given: WheelDirection[] = [];
  for (const [time, deltaY] of events) {
    const dir = gesture.feed({ time, deltaY, deltaMode: 0 });
    if (dir) given.push(dir);
  }
  return given;
}

/** A touchpad swipe: sizes rise to `peak` and fall to 1 px, 15 ms apart, starting at `start`. */
function swipe(start: number, sign: 1 | -1, peak = 80): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < 60; i++) {
    const size = i < 20 ? 1 + ((peak - 1) * i) / 19 : Math.max(1, peak * Math.pow(0.88, i - 19));
    out.push([start + i * 15, sign * size]);
  }
  return out;
}

await describe('FT-phongpx-v0.0.0.1-09 one wheel gesture is one command', async () => {
  await it('FT-09 one wheel notch gives one next', () => {
    assert.deepEqual(run([[1000, 100]]), [1]);
  });

  await it('FT-09 a touchpad swipe with inertia gives one next', () => {
    const events = swipe(0, 1);
    assert.equal(events.length, 60);
    assert.ok(events[59][0] - events[0][0] >= 880);
    assert.deepEqual(run(events), [1]);
  });

  await it('FT-09 sizes 1 then 9 are one gesture, not two', () => {
    assert.deepEqual(
      run([
        [0, 1],
        [16, 9],
        [32, 30],
        [48, 20],
      ]),
      [1],
    );
  });

  await it('FT-09 two separate swipes give two commands', () => {
    const first = swipe(0, 1);
    const end = first[first.length - 1][0];
    assert.deepEqual(run([...first, ...swipe(end + 400, 1)]), [1, 1]);
  });

  await it('FT-09 a swipe in the other direction gives previous', () => {
    const first = swipe(0, 1);
    const end = first[first.length - 1][0];
    assert.deepEqual(run([...first, ...swipe(end + 400, -1)]), [1, -1]);
  });

  await it('FT-09 a reversal without a pause starts a new gesture', () => {
    assert.deepEqual(
      run([
        [0, 40],
        [20, 30],
        [40, -40],
        [60, -30],
      ]),
      [1, -1],
    );
  });

  await it('FT-09 a clear rise after the size has fallen starts a new gesture', () => {
    const events: [number, number][] = [
      [0, 80],
      [20, 60],
      [40, 30],
      [60, 10],
      [80, 3],
      [100, 2],
      [120, 70],
      [140, 90],
    ];
    assert.deepEqual(run(events), [1, 1]);
  });

  await it('FT-09 jitter in the tail of a swipe is not a new gesture', () => {
    const tail: [number, number][] = [
      [0, 80],
      [20, 40],
      [40, 10],
      [60, 2],
      [80, 1],
      [100, 4],
      [120, 2],
      [140, 5],
    ];
    assert.deepEqual(run(tail), [1]);
  });

  await it('FT-09 a very small move gives no command', () => {
    assert.deepEqual(run([[0, 2]]), []);
    assert.deepEqual(
      run([
        [0, 2],
        [16, 3],
      ]),
      [],
    );
  });

  await it('FT-09 a gesture that began before a flight gives none after it', () => {
    const gesture = createWheelGesture();
    assert.equal(gesture.feed({ time: 0, deltaY: 1, deltaMode: 0 }), 0);
    gesture.consume();
    assert.equal(gesture.feed({ time: 16, deltaY: 60, deltaMode: 0 }), 0);
    assert.equal(gesture.feed({ time: 500, deltaY: 60, deltaMode: 0 }), 1);
  });

  await it('FT-09 lines and pages are counted in pixels', () => {
    assert.equal(wheelPixels(3, 1), 48);
    assert.equal(wheelPixels(1, 2, 700), 700);
    assert.equal(wheelPixels(5, 0), 5);
    const gesture = createWheelGesture();
    assert.equal(gesture.feed({ time: 0, deltaY: 1, deltaMode: 1 }), 1);
  });
});

await describe('FT-phongpx-v0.0.0.1-13 a gesture is routed once, when it starts', async () => {
  await it('only the first event of a swipe starts a gesture', () => {
    const gesture = createWheelGesture();
    const starts = swipe(1000, 1).map(([time, deltaY]) => {
      gesture.feed({ time, deltaY, deltaMode: 0 });
      return gesture.started();
    });
    assert.equal(starts.filter(Boolean).length, 1);
    assert.equal(starts[0], true);
  });

  await it('a pause, a reversal and a notch each start a new gesture', () => {
    const gesture = createWheelGesture();
    const start = (time: number, deltaY: number) => {
      gesture.feed({ time, deltaY, deltaMode: 0 });
      return gesture.started();
    };
    assert.equal(start(1000, 100), true);
    assert.equal(start(1050, 100), false);
    assert.equal(start(1100, -100), true);
    assert.equal(start(1500, -100), true);
  });

  await it('an empty event starts nothing', () => {
    const gesture = createWheelGesture();
    gesture.feed({ time: 1000, deltaY: 0, deltaMode: 0 });
    assert.equal(gesture.started(), false);
  });
});

await describe('review CR-19 a swipe goes where it ends', async () => {
  await it('a swipe up is next and a swipe down is previous', () => {
    assert.equal(swipeDirection(120), 1);
    assert.equal(swipeDirection(-120), -1);
  });
  await it('a small move up that ends in a long swipe down is previous', () => {
    // The net travel decides, not the first move.
    assert.equal(swipeDirection(-90), -1);
  });
  await it('a short move gives nothing', () => {
    assert.equal(swipeDirection(30), 0);
    assert.equal(swipeDirection(-12), 0);
  });
});
