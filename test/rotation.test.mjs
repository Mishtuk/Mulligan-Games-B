import test from 'node:test';
import assert from 'node:assert/strict';
import { ROTATE_MS, step, tabKey, shouldRun, startsPaused, slideLabel, dotLabel } from '../public/js/rel-logic.js';

const idle = { paused: false, hover: false, focus: false, hidden: false, reduced: false, n: 5 };

test('rotation: 7 seconds, next index wraps both ways', () => {
  assert.equal(ROTATE_MS, 7000);
  assert.equal(step(4, 5), 0); assert.equal(step(0, 5, -1), 4); assert.equal(step(1, 5), 2); assert.equal(step(0, 0), 0);
});

test('rotation: the timer runs only when nothing says stop', () => {
  assert.equal(shouldRun(idle), true);
  for (const k of ['paused', 'hover', 'focus', 'hidden', 'reduced']) assert.equal(shouldRun({ ...idle, [k]: true }), false, k);
  assert.equal(shouldRun({ ...idle, n: 1 }), false); // one slide: nothing to rotate
});

test('rotation: reduced motion starts Paused and never runs, whatever else is true', () => {
  assert.equal(startsPaused(true), true); assert.equal(startsPaused(false), false);
  assert.equal(shouldRun({ ...idle, reduced: true }), false);
  assert.equal(shouldRun({ ...idle, reduced: true, paused: false, hover: false, focus: false }), false);
});

test('rotation: a visitor Pause is sticky (hover or focus leaving does not restart it)', () => {
  const s = { ...idle, paused: true, hover: true };
  assert.equal(shouldRun(s), false);
  assert.equal(shouldRun({ ...s, hover: false }), false);
  assert.equal(shouldRun({ ...s, hover: false, paused: false }), true); // only Play restarts
});

test('writer strings: slide, dot and position labels', () => {
  assert.equal(slideLabel(1, 5, 'Star Trek'), '2 of 5: Star Trek');
  assert.equal(dotLabel(1, 'Star Trek'), 'Show release 2: Star Trek');
});

test('tabs keyboard model: arrows wrap, Home and End jump, other keys are left alone', () => {
  assert.equal(tabKey('ArrowRight', 4, 5), 0); assert.equal(tabKey('ArrowLeft', 0, 5), 4);
  assert.equal(tabKey('ArrowRight', 1, 5), 2); assert.equal(tabKey('Home', 3, 5), 0); assert.equal(tabKey('End', 0, 5), 4);
  assert.equal(tabKey('Tab', 0, 5), null); assert.equal(tabKey('Enter', 0, 5), null);
});
