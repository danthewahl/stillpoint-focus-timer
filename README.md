# Stillpoint Focus Timer

A small, dependency-free focus timer that runs entirely in the browser. Pick a focus session or a break, start the clock, and give the next few minutes one job. No account, no build, no backend.

Copy the app files (index.html, style.css, app.mjs, timer.mjs) to any static host and open index.html over HTTPS or localhost.

Unit: node --test tests/timer.test.mjs
Browser: node tests/browser.cjs (requires Playwright and installed Chromium).
