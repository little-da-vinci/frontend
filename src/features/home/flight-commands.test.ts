import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  commandForKey,
  samePageHashOf,
  createCommandQueue,
  stopFor,
  type FlightCommand,
  type KeyContext,
  type KeyInput,
} from './flight-commands.ts';

const STOPS = 9;
const next: FlightCommand = { kind: 'next' };
const previous: FlightCommand = { kind: 'previous' };

await describe('FT-phongpx-v0.0.0.1-09 from command to stop', async () => {
  await it('FT-09 each command leads to its stop', () => {
    assert.equal(stopFor(3, next, STOPS), 4);
    assert.equal(stopFor(3, previous, STOPS), 2);
    assert.equal(stopFor(3, { kind: 'first' }, STOPS), 0);
    assert.equal(stopFor(3, { kind: 'last' }, STOPS), 8);
    assert.equal(stopFor(3, { kind: 'goto', stop: 5 }, STOPS), 5);
    assert.equal(stopFor(3, { kind: 'goto', stop: 99 }, STOPS), 8);
  });

  await it('FT-09 at the ends of the page the stop does not change', () => {
    const queue = createCommandQueue(STOPS);
    assert.equal(queue.give(previous, { current: 0, busy: false }), null);
    assert.equal(queue.give(next, { current: 8, busy: false }), null);
    assert.equal(queue.give(next, { current: 7, busy: false }), 8);
  });

  await it('FT-09 a command during a flight is remembered once and run once after the landing', () => {
    const queue = createCommandQueue(STOPS);
    assert.equal(queue.give(next, { current: 0, busy: false }), 1);
    for (let i = 0; i < 7; i++) assert.equal(queue.give(next, { current: 0, busy: true }), null);
    assert.deepEqual(queue.pending(), next);
    assert.deepEqual(queue.landed(1), { stop: 2, command: next });
    assert.equal(queue.landed(2), null);
    assert.equal(queue.pending(), null);
  });

  await it('FT-09 8 presses on stage 01 lead to stage 02 and then stage 03', () => {
    const queue = createCommandQueue(STOPS);
    let current = 0;
    const first = queue.give(next, { current, busy: false });
    assert.equal(first, 1);
    for (let i = 0; i < 7; i++) queue.give(next, { current, busy: true });
    current = 1;
    const second = queue.landed(current);
    assert.equal(second?.stop, 2);
    current = 2;
    assert.equal(queue.landed(current), null);
  });

  await it('FT-09 the latest command replaces the former', () => {
    const queue = createCommandQueue(STOPS);
    queue.give(next, { current: 1, busy: true });
    queue.give({ kind: 'goto', stop: 6 }, { current: 1, busy: true });
    queue.give(previous, { current: 1, busy: true });
    assert.deepEqual(queue.landed(2), { stop: 1, command: previous });
  });

  await it('FT-09 with nothing remembered no other flight starts', () => {
    const queue = createCommandQueue(STOPS);
    assert.equal(queue.landed(1), null);
  });

  await it('FT-09 a remembered command that leads nowhere is dropped', () => {
    const queue = createCommandQueue(STOPS);
    queue.give({ kind: 'goto', stop: 2 }, { current: 1, busy: true });
    assert.equal(queue.landed(2), null);
  });

  await it('FT-09 clearing forgets the remembered command', () => {
    const queue = createCommandQueue(STOPS);
    queue.give(next, { current: 1, busy: true });
    queue.clear();
    assert.equal(queue.landed(1), null);
  });
});

const key = (k: string, extra: Partial<KeyInput> = {}): KeyInput => ({
  key: k,
  shiftKey: false,
  altKey: false,
  ctrlKey: false,
  metaKey: false,
  ...extra,
});
const free: KeyContext = { typing: false, menuOpen: false, onButton: false };

await describe('FT-phongpx-v0.0.0.1-09 keys give commands (D-17)', async () => {
  await it('FT-09 keys that move forward and back', () => {
    for (const k of ['ArrowDown', 'PageDown', ' ']) assert.deepEqual(commandForKey(key(k), free), next);
    for (const k of ['ArrowUp', 'PageUp']) assert.deepEqual(commandForKey(key(k), free), previous);
    assert.deepEqual(commandForKey(key(' ', { shiftKey: true }), free), previous);
    assert.deepEqual(commandForKey(key('Home'), free), { kind: 'first' });
    assert.deepEqual(commandForKey(key('End'), free), { kind: 'last' });
  });

  await it('FT-09 other keys and modified keys are left to the browser', () => {
    assert.equal(commandForKey(key('a'), free), null);
    assert.equal(commandForKey(key('Tab'), free), null);
    assert.equal(commandForKey(key('ArrowDown', { altKey: true }), free), null);
    assert.equal(commandForKey(key('ArrowDown', { ctrlKey: true }), free), null);
    assert.equal(commandForKey(key('ArrowDown', { metaKey: true }), free), null);
    assert.equal(commandForKey(key('ArrowDown', { shiftKey: true }), free), null);
    assert.equal(commandForKey(key('End', { shiftKey: true }), free), null);
  });

  await it('FT-09 typing, an open menu and Space on a button are left to the browser', () => {
    assert.equal(commandForKey(key('ArrowDown'), { ...free, typing: true }), null);
    assert.equal(commandForKey(key('Home'), { ...free, typing: true }), null);
    assert.equal(commandForKey(key('PageDown'), { ...free, menuOpen: true }), null);
    assert.equal(commandForKey(key(' '), { ...free, onButton: true }), null);
    assert.deepEqual(commandForKey(key('ArrowDown'), { ...free, onButton: true }), next);
  });
});

await describe('review CR-22 only a link to this page and this query is taken over', async () => {
  const here = { origin: 'https://x.test', pathname: '/', search: '' };
  const link = (over: Partial<{ origin: string; pathname: string; search: string; hash: string }>) => ({
    ...here,
    hash: '#tran-tro',
    ...over,
  });
  await it('takes over a link to a target of this page', () => {
    assert.equal(samePageHashOf(link({}), here), 'tran-tro');
  });
  await it('leaves a link with another query native', () => {
    assert.equal(samePageHashOf(link({ search: '?fx=lite' }), here), null);
    assert.equal(samePageHashOf(link({}), { ...here, search: '?fx=lite' }), null);
  });
  await it('takes over a link with the same query', () => {
    const same = { ...here, search: '?fx=lite' };
    assert.equal(samePageHashOf(link({ search: '?fx=lite' }), same), 'tran-tro');
  });
  await it('leaves #main, another page and a link with no hash native', () => {
    assert.equal(samePageHashOf(link({ hash: '#main' }), here), null);
    assert.equal(samePageHashOf(link({ pathname: '/other' }), here), null);
    assert.equal(samePageHashOf(link({ hash: '' }), here), null);
  });
});
