export const PRESETS = Object.freeze({ focus: 25, short: 5, long: 15 });
export const MINUTE = 60_000;

export function createTimer(mode = 'focus') {
  if (!Object.hasOwn(PRESETS, mode)) throw new RangeError('Unknown timer preset');
  return { mode, remaining: PRESETS[mode] * MINUTE, deadline: null };
}

export function timeLeft(timer, now) {
  return timer.deadline === null ? timer.remaining : Math.max(0, timer.deadline - now);
}

export function start(timer, now) {
  if (timer.deadline !== null || timer.remaining === 0) return timer;
  return { ...timer, deadline: now + timer.remaining };
}

export function pause(timer, now) {
  return { ...timer, remaining: timeLeft(timer, now), deadline: null };
}

export function formatTime(milliseconds) {
  const seconds = Math.ceil(milliseconds / 1000);
  return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
}
