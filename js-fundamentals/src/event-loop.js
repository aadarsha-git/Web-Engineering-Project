/**
 * Event-loop ordering lab.
 *
 * Run with: node src/event-loop.js
 *
 * Prediction (before running):
 *   1 sync start
 *   2 sync inside async fn (before first await)
 *   2b sync end
 *   3 nextTick
 *   4 microtask: promise.then
 *   5 microtask: queueMicrotask
 *   5b microtask: after await
 *   6/7 macrotask: setTimeout 0 / setImmediate (order can vary)
 *
 * Actual on Node 22.15.0 in this ESM entry point: the promise microtasks run
 * before process.nextTick, because ESM module evaluation itself happens in a
 * microtask. Run the CJS twin (src/event-loop.cjs) to see nextTick first.
 * See NOTES.md for the full predicted-vs-actual table.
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
