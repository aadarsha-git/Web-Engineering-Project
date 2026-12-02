/**
 * Small, dependency-free async utilities for the lab.
 *
 * All utilities that accept an AbortSignal reject with the signal's reason
 * (or an AbortError when the signal has no reason) as soon as it is aborted.
 */

const DEFAULT_ABORT_MESSAGE = 'The operation was aborted';

/**
 * Turn an AbortSignal's reason into a useful Error. The browser/Node default
 * reason is a DOMException named "AbortError"; a caller may also pass any
 * Error via controller.abort(error).
 *
 * @param {AbortSignal | undefined} signal
 * @returns {Error | DOMException}
 */
function abortError(signal) {
  const reason = signal?.reason;

  if (reason instanceof Error) return reason;
  if (reason && typeof reason === 'object' && reason.name === 'AbortError') {
    return reason;
  }

  const error = new Error(
    typeof reason === 'string' && reason.length > 0 ? reason : DEFAULT_ABORT_MESSAGE,
  );
  error.name = 'AbortError';
  error.code = 'ABORT_ERR';
  return error;
}

/**
 * @param {AbortSignal | undefined} signal
 */
function throwIfAborted(signal) {
  if (signal?.aborted) throw abortError(signal);
}

/**
 * Race a promise against an abort signal, cleaning up the listener whichever
 * side wins. Aborting only rejects this wrapper; a task that wants to stop its
 * own work should receive the same signal and listen for it too.
 *
 * @template T
 * @param {Promise<T> | T} promise
 * @param {AbortSignal | undefined} signal
 * @returns {Promise<T>}
 */
function abortable(promise, signal) {
  if (!signal) return Promise.resolve(promise);
  if (signal.aborted) return Promise.reject(abortError(signal));

  return new Promise((resolve, reject) => {
    const cleanup = () => signal.removeEventListener('abort', onAbort);
    const onAbort = () => {
      cleanup();
      reject(abortError(signal));
    };

    signal.addEventListener('abort', onAbort, { once: true });

    Promise.resolve(promise).then(
      (value) => {
        cleanup();
        resolve(value);
      },
      (error) => {
        cleanup();
        reject(error);
      },
    );
  });
}

/**
 * Wait for a number of milliseconds.
 *
 * @param {number} ms
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<void>}
 */
export function sleep(ms, { signal } = {}) {
  if (signal?.aborted) return Promise.reject(abortError(signal));

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);

    const onAbort = () => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      reject(abortError(signal));
    };

    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Call an async function until it succeeds, using exponential backoff.
 *
 * fn receives (attempt, { signal }) so cooperative work can be cancelled too.
 * The delay before the next attempt is delayMs * 2 ** attempt.
 *
 * @template T
 * @param {(attempt: number, context: { signal?: AbortSignal }) => Promise<T> | T} fn
 * @param {{
 *   retries?: number,
 *   delayMs?: number,
 *   signal?: AbortSignal,
 *   onRetry?: (error: unknown, nextAttempt: number, waitMs: number) => void,
 * }} [options]
 * @returns {Promise<T>}
 */
export async function retry(
  fn,
  { retries = 3, delayMs = 100, signal, onRetry } = {},
) {
  if (typeof fn !== 'function') {
    throw new TypeError('retry() expects a function');
  }
  if (!Number.isInteger(retries) || retries < 0) {
    throw new RangeError('retries must be a non-negative integer');
  }
  if (typeof delayMs !== 'number' || !Number.isFinite(delayMs) || delayMs < 0) {
    throw new RangeError('delayMs must be a non-negative number');
  }

  let lastError;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    throwIfAborted(signal);

    try {
      // Promise.resolve().then(...) also turns a synchronous throw into a
      // rejection, and abortable() makes the attempt cancellable in-flight.
      return await abortable(
        Promise.resolve().then(() => fn(attempt, { signal })),
        signal,
      );
    } catch (error) {
      if (signal?.aborted) throw abortError(signal);

      lastError = error;
      if (attempt === retries) break;

      const waitMs = delayMs * 2 ** attempt;
      onRetry?.(error, attempt + 1, waitMs);
      await sleep(waitMs, { signal });
    }
  }

  throw lastError;
}

/**
 * Reject if a promise does not settle within ms milliseconds.
 *
 * The third argument may be an AbortSignal or an options object containing
 * one. Aborting rejects the returned promise immediately; it does not cancel
 * the underlying promise unless that promise was created with the same signal.
 *
 * @template T
 * @param {Promise<T>} promise
 * @param {number} ms
 * @param {AbortSignal | { signal?: AbortSignal }} [options]
 * @returns {Promise<T>}
 */
export function withTimeout(promise, ms, options = {}) {
  const signal =
    options && typeof options.addEventListener === 'function'
      ? options
      : options?.signal;

  if (signal?.aborted) return Promise.reject(abortError(signal));
  if (typeof ms !== 'number' || !Number.isFinite(ms) || ms < 0) {
    return Promise.reject(new RangeError('ms must be a non-negative number'));
  }

  let timer;
  let onAbort;

  const timeout = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`Timed out after ${ms}ms`)),
      ms,
    );
  });

  /** @type {Array<Promise<unknown>>} */
  const racers = [Promise.resolve(promise), timeout];

  if (signal) {
    racers.push(
      new Promise((_, reject) => {
        onAbort = () => reject(abortError(signal));
        signal.addEventListener('abort', onAbort, { once: true });
      }),
    );
  }

  return Promise.race(racers).finally(() => {
    clearTimeout(timer);
    if (onAbort) signal?.removeEventListener('abort', onAbort);
  });
}

/**
 * Run async tasks with at most `limit` in flight, preserving result order.
 *
 * @template T
 * @param {Array<() => Promise<T> | T>} tasks
 * @param {number} [limit]
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<T[]>}
 */
export async function pool(tasks, limit = 2, { signal } = {}) {
  if (!Array.isArray(tasks)) {
    throw new TypeError('pool() expects an array of task functions');
  }
  if (!Number.isInteger(limit) || limit < 1) {
    throw new RangeError('limit must be a positive integer');
  }

  throwIfAborted(signal);

  const results = new Array(tasks.length);
  let next = 0;

  async function worker() {
    while (next < tasks.length) {
      throwIfAborted(signal);

      const index = next;
      next += 1;

      results[index] = await abortable(
        Promise.resolve().then(() => tasks[index]()),
        signal,
      );
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, tasks.length) }, () => worker()),
  );

  return results;
}
