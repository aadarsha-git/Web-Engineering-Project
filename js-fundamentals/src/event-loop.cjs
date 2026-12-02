/**
 * The same event-loop demo as event-loop.js, but as CommonJS.
 *
 * This file is a comparison point, not a replacement: CJS entry points run as
 * a normal macrotask, so process.nextTick is drained before promise
 * microtasks. An ESM entry point is evaluated inside a microtask, so the
 * nextTick scheduled at module top level is drained after the current
 * microtask queue. See NOTES.md.
 *
 * Run with: node src/event-loop.cjs
 */

console.log('1 sync start');

setTimeout(() => console.log('6 macrotask: setTimeout 0'), 0);
setImmediate(() => console.log('7 macrotask: setImmediate'));

Promise.resolve().then(() => console.log('4 microtask: promise.then'));
queueMicrotask(() => console.log('5 microtask: queueMicrotask'));
process.nextTick(() => console.log('3 nextTick'));

(async () => {
  console.log('2 sync inside async fn (before first await)');
  await null;
  console.log('5b microtask: after await');
})();

console.log('2b sync end');
