import assert from 'node:assert/strict';
import { test } from 'node:test';

import { pool, retry, sleep, withTimeout } from '../src/async-utils.js';

test('sleep waits at least the requested time', async () => {
  const started = Date.now();
  await sleep(20);
  assert.ok(Date.now() - started >= 15);
});

test('retry succeeds after failures', async () => {
  let calls = 0;

  const result = await retry(
    async () => {
      calls += 1;
      if (calls < 3) throw new Error('flaky');
      return 'ok';
    },
    { retries: 3, delayMs: 5 },
  );

  assert.equal(result, 'ok');
  assert.equal(calls, 3);
});

test('retry exhausts retries and throws the last error', async () => {
  let calls = 0;

  await assert.rejects(
    retry(
      async () => {
        calls += 1;
        throw new Error(`fail ${calls}`);
      },
      { retries: 2, delayMs: 1 },
    ),
    /fail 3/,
  );

  assert.equal(calls, 3);
});

test('retry passes the attempt number and abort signal to fn', async () => {
  const controller = new AbortController();
  const attempts = [];
  let receivedSignal;

  const result = await retry(
    async (attempt, { signal }) => {
      attempts.push(attempt);
      receivedSignal = signal;
      if (attempt < 2) throw new Error('again');
      return 'done';
    },
    { retries: 3, delayMs: 1, signal: controller.signal },
  );

  assert.equal(result, 'done');
  assert.deepEqual(attempts, [0, 1, 2]);
  assert.equal(receivedSignal, controller.signal);
});

test('retry calls onRetry with the next attempt and backoff delay', async () => {
  const retries = [];

  await retry(
    async (attempt) => {
      if (attempt < 2) throw new Error(`attempt ${attempt}`);
      return 'ok';
    },
    {
      retries: 2,
      delayMs: 5,
      onRetry: (error, nextAttempt, waitMs) => {
        retries.push({ message: error.message, nextAttempt, waitMs });
      },
    },
  );

  assert.deepEqual(retries, [
    { message: 'attempt 0', nextAttempt: 1, waitMs: 5 },
    { message: 'attempt 1', nextAttempt: 2, waitMs: 10 },
  ]);
});

test('withTimeout resolves work that finishes in time', async () => {
  const result = await withTimeout(sleep(5).then(() => 'done'), 100);
  assert.equal(result, 'done');
});

test('withTimeout rejects slow work', async () => {
  await assert.rejects(withTimeout(sleep(200), 20), /Timed out after 20ms/);
});

test('pool preserves order', async () => {
  const out = await pool(
    [1, 2, 3].map((n) => async () => {
      await sleep(10);
      return n;
    }),
    2,
  );

  assert.deepEqual(out, [1, 2, 3]);
});

test('pool respects the concurrency limit', async () => {
  let active = 0;
  let maxActive = 0;

  const tasks = Array.from({ length: 6 }, (_, index) => async () => {
    active += 1;
    maxActive = Math.max(maxActive, active);
    await sleep(5);
    active -= 1;
    return index;
  });

  const out = await pool(tasks, 2);

  assert.deepEqual(out, [0, 1, 2, 3, 4, 5]);
  assert.ok(maxActive <= 2, `expected at most 2 in flight, saw ${maxActive}`);
});

test('pool handles an empty task list', async () => {
  assert.deepEqual(await pool([], 2), []);
});

test('pool rejects an invalid limit', async () => {
  await assert.rejects(pool([], 0), RangeError);
  await assert.rejects(pool([], 1.5), RangeError);
});
