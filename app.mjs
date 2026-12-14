import { PRESETS, MINUTE, createTimer, timeLeft, start, pause, formatTime } from './timer.mjs';

const display = document.querySelector('#display');
const status = document.querySelector('#status');
const meter = document.querySelector('#track');
const action = document.querySelector('#action');
const reset = document.querySelector('#reset');
const modes = [...document.querySelectorAll('[data-mode]')];
let timer = createTimer();
let tick;

function render() {
  const now = Date.now();
  const remaining = timeLeft(timer, now);
  if (remaining === 0 && timer.deadline !== null) {
    timer = pause(timer, now);
    status.textContent = timer.mode === 'focus' ? 'Focus session complete. Time for a break.' : 'Break complete. Ready to focus again?';
  }
  if (timer.deadline === null) {
    clearInterval(tick);
    tick = undefined;
  }
  const time = formatTime(remaining);
  display.textContent = time;
  document.title = timer.deadline === null ? 'Stillpoint · Focus timer' : time + ' · Stillpoint';
  meter.style.setProperty('--pct', String(remaining / (PRESETS[timer.mode] * MINUTE) * 100) + '%');
  action.textContent = timer.deadline !== null ? 'Pause' : remaining === 0 ? 'Start again' : remaining < PRESETS[timer.mode] * MINUTE ? 'Resume' : 'Start timer';
  for (const button of modes) button.setAttribute('aria-pressed', String(button.dataset.mode === timer.mode));
}

action.addEventListener('click', () => {
  const now = Date.now();
  if (timer.deadline !== null) {
    timer = pause(timer, now);
    if (timer.remaining > 0) status.textContent = 'Timer paused.';
    else status.textContent = 'Session complete.';
  } else {
    if (timer.remaining === 0) timer = createTimer(timer.mode);
    timer = start(timer, now);
    status.textContent = timer.mode === 'focus' ? 'Focus session in progress.' : 'Break in progress.';
    tick ??= setInterval(render, 200);
  }
  render();
});

reset.addEventListener('click', () => {
  timer = createTimer(timer.mode);
  status.textContent = 'Timer reset.';
  render();
});

for (const button of modes) {
  button.addEventListener('click', () => {
    if (button.dataset.mode === timer.mode) return;
    timer = createTimer(button.dataset.mode);
    status.textContent = button.textContent.trim() + ' selected.';
    render();
  });
}

document.addEventListener('visibilitychange', render);
window.addEventListener('pageshow', render);
render();
