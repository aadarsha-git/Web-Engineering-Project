/**
 * Starvation demo: a self-replenishing microtask queue delays the timer
 * callback until every microtask has drained.
 *
 * Run with: node src/starvation.js
 */

const started = Date.now();
let n = 0;

setTimeout(() => {
  const elapsed = Date.now() - started;
  console.log(
    `timer fired after ${elapsed}ms (delayed by ${n} spin iterations)`,
  );
}, 0);

function spin() {
  if (n++ < 1e5) {
    queueMicrotask(spin);
  } else {
    console.log('microtasks done');
  }
}

spin();
