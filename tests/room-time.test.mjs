import test from 'node:test';
import assert from 'node:assert/strict';
import { endTimes, bookingCost } from '../src/lib/room-time.mjs';

test('the final start time leaves just the closing slot', () => {
  assert.deepEqual(endTimes('19:00'), ['20:00']);
  assert.deepEqual(endTimes('20:00'), []);
});

test('only later slots are offered across the morning boundary', () => {
  assert.equal(endTimes('09:00')[0], '10:00');
  assert.equal(endTimes('09:00').length, 11);
});

test('whole-hour quotes cannot become negative when changing start time', () => {
  assert.equal(bookingCost('09:00','12:00',12.5), 37.5);
  assert.equal(bookingCost('12:00','09:00',12.5), 0);
  assert.equal(bookingCost('12:00','12:00',12.5), 0);
});
