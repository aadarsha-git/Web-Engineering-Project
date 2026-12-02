import assert from 'node:assert/strict';
import { test } from 'node:test';

import { retry, sleep, withTimeout } from '../src/async-utils.js';

const isAbortError = (error) => {
  assert.equal(error.name, 'AbortError');
  return true;
};

test('retry rejects immediately when the signal is already aborted', async () => {
  const controller = new AbortController();
  controller.abort();
  let calls = 0;

  await assert.rejects(
    retry(
      async () => {
        calls += 1;
        return 'never';
      },
      { signal: controller.signal },
    ),
    isAbortError,
  );

  assert.equal(calls, 0);
});

test('retry aborts an in-flight attempt', async () => {
  const controller = new AbortController();
  const started = Date.now();

  const promise = retry(
    async (attempt, { signal }) => {
      await sleep(1_000, { signal });
      return `too late (${attempt})`;
    },
    { signal: controller.signal },
  );

  setTimeout(() => controller.abort(), 10);

  await assert.rejects(promise, isAbortError);
  assert.ok(Date.now() - started < 500, 'abort should not wait for the task');
});

test('retry stops during the backoff delay', async () => {
  const controller = new AbortController();
  let calls = 0;

  const promise = retry(
    async () => {
      calls += 1;
      throw new Error('nope');
    },
    { retries: 5, delayMs: 1_000, signal: controller.signal },
  );

  setTimeout(() => controller.abort(), 10);

  await assert.rejects(promise, isAbortError);
  assert.equal(calls, 1);
});

test('retry surfaces a caller-provided abort reason', async () => {
  const controller = new AbortController();
  const promise = retry(async () => 'never', { signal: controller.signal });

  controller.abort(new Error('cancelled by caller'));

  await assert.rejects(promise, /cancelled by caller/);
});

test('withTimeout rejects when a caller aborts it', async () => {
  const controller = new AbortController();

  const promise = withTimeout(
    sleep(1_000, { signal: controller.signal }),
    5_000,
    { signal: controller.signal },
  );

  setTimeout(() => controller.abort(), 10);

  await assert.rejects(promise, isAbortError);
});

test('withTimeout accepts an AbortSignal directly as its third argument', async () => {
  const controller = new AbortController();

  const promise = withTimeout(
    sleep(1_000, { signal: controller.signal }),
    5_000,
    controller.signal,
  );

  controller.abort();

  await assert.rejects(promise, isAbortError);
});

test('withTimeout rejects an already-aborted signal before starting', async () => {
  const controller = new AbortController();
  controller.abort();

  await assert.rejects(
    withTimeout(Promise.resolve('unused'), 100, { signal: controller.signal }),
    isAbortError,
  );
});

test('withTimeout surfaces a caller-provided abort reason', async () => {
  const controller = new AbortController();
  const promise = withTimeout(
    sleep(1_000, { signal: controller.signal }),
    5_000,
    { signal: controller.signal },
  );

  controller.abort(new Error('cancelled by caller'));

  await assert.rejects(promise, /cancelled by caller/);
});
