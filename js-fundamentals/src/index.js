import { createRequire } from 'node:module';

import { pool, retry, sleep, withTimeout } from './async-utils.js';
import { makeCounter, memoize } from './closures.js';
import { TaskQueue } from './task-queue.js';

// CommonJS interop: createRequire() lets an ESM file load legacy .cjs modules.
const require = createRequire(import.meta.url);
const { add } = require('./legacy.cjs');

console.log('start (ESM with top-level await)');
console.log('CJS interop: add(2, 3) =', add(2, 3));

await sleep(100);
console.log('done after 100ms');

let attempt = 0;
const retryResult = await retry(
  async () => {
    attempt += 1;
    if (attempt < 3) throw new Error('flaky attempt');
    return `succeeded on attempt ${attempt}`;
  },
  { retries: 3, delayMs: 5 },
);
console.log('retry:', retryResult);

try {
  await withTimeout(sleep(200), 20);
} catch (error) {
  console.log('withTimeout:', error.message);
}

const pooled = await pool(
  [1, 2, 3].map((n) => async () => {
    await sleep(10);
    return n * 10;
  }),
  2,
);
console.log('pool:', pooled);

const counter = makeCounter(10);
counter.inc();
counter.inc();
counter.dec();
console.log('counter.value:', counter.value);

const square = memoize((n) => {
  console.log(`  memoize computing ${n}`);
  return n * n;
});
console.log('memoize:', square(4), square(4));

const queue = new TaskQueue('demo')
  .push(async () => 'first')
  .push(async () => 'second');
console.log(
  'TaskQueue results:',
  await queue.runAll(),
  '| size after runAll:',
  queue.size,
);
