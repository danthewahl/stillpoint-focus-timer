import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PRESETS, MINUTE, createTimer, timeLeft, start, pause, formatTime } from '../dist/timer.mjs';

for (const [mode, minutes] of Object.entries(PRESETS)) {
  test(mode + ' preset, paused by default', () => {
    const t = createTimer(mode);
    assert.equal(timeLeft(t, 0), minutes * MINUTE);
    assert.equal(timeLeft(t, 40 * MINUTE), minutes * MINUTE);
  });
}
test('rejects invalid and inherited mode names', () => {
  assert.throws(() => createTimer('invalid'), RangeError);
  assert.throws(() => createTimer('constructor'), RangeError);
});
test('uses a deadline, independent of interval frequency', () => {
  const t = start(createTimer('short'), 30_000);
  assert.equal(timeLeft(t, 300_001), 29_999);
  assert.equal(timeLeft(t, 500_000), 0);
});
test('pause and resume preserve milliseconds', () => {
  const running = start(createTimer('short'), 5000);
  const paused = pause(running, 5700);
  assert.equal(timeLeft(paused, 99_000), 299_300);
  assert.equal(timeLeft(start(paused, 99_000), 100_000), 298_300);
});
test('double start does not move a deadline', () => {
  const timer = start(createTimer(), 10);
  assert.equal(start(timer, 20), timer);
});
test('completed timer stays stopped until intentionally reset', () => {
  const t = pause(start(createTimer('short'), 0), 999_000);
  assert.equal(t.deadline, null);
  assert.equal(t.remaining, 0);
  assert.equal(start(t, 1_000_000), t);
  assert.equal(createTimer(t.mode).remaining, 5 * MINUTE);
});
test('formatting rounds up so zero does not appear early', () => {
  assert.equal(formatTime(1), '00:01');
  assert.equal(formatTime(59_999), '01:00');
  assert.equal(formatTime(0), '00:00');
});
