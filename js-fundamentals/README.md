# js-fundamentals

Assignment 1.1 for **ITEX 320 — Advanced JavaScript (ES6+)**.

A dependency-free Node.js lab covering ESM/CJS interop, async utilities,
closures, classes with `#private` fields, and the event loop (microtasks,
`process.nextTick`, macrotasks and starvation).

## Requirements

- Node.js **22+**
- No bundler, framework or npm dependencies

## Run it

```bash
cd js-fundamentals

npm test                    # 32 tests, node:test
npm start                   # ESM + top-level await + CJS interop demo
npm run demo:event-loop     # Part C ordering lab
npm run demo:starvation     # microtask starvation demo
node src/event-loop.cjs     # CJS twin for comparison
```

## Project structure

```text
js-fundamentals/
├── package.json          # "type": "module", start/test/demo scripts
├── NOTES.md              # predicted vs actual, explanations, short answers
├── docs/                 # captured terminal output (txt + png)
├── src/
│   ├── async-utils.js    # sleep, retry, withTimeout, pool (+ AbortSignal)
│   ├── closures.js       # makeCounter, multi-argument memoize
│   ├── event-loop.js     # ESM event-loop demo
│   ├── event-loop.cjs    # CJS twin: nextTick ordering comparison
│   ├── starvation.js     # microtask loop delays a timer
│   ├── index.js          # runnable demo / top-level await
│   ├── legacy.cjs        # tiny CommonJS module
│   └── task-queue.js     # TaskQueue with #items and static #created
└── test/
    ├── async-utils.test.js
    ├── abort.test.js     # bonus AbortSignal coverage
    ├── closures.test.js
    ├── event-loop.test.js
    └── task-queue.test.js
```

## What each part shows

### Part A — ESM setup and CJS interop

`package.json` sets `"type": "module"`, and `src/index.js` uses top-level
`await`. The legacy CommonJS module is loaded from ESM with `createRequire`:

```js
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { add } = require('./legacy.cjs');
```

### Part B — Async utilities

- `sleep(ms, { signal })`
- `retry(fn, { retries, delayMs, signal, onRetry })` with exponential backoff
- `withTimeout(promise, ms, { signal })` (also accepts a signal directly)
- `pool(tasks, limit, { signal })` preserving result order while limiting
  concurrency

Every utility is tested, including error paths and concurrency limits.

### Part C — Event loop

The ESM demo produces this order on Node 22.15.0:

```text
1 sync start
2 sync inside async fn (before first await)
2b sync end
4 microtask: promise.then
5 microtask: queueMicrotask
5b microtask: after await
3 nextTick
7 macrotask: setImmediate
6 macrotask: setTimeout 0
```

The same code as a CommonJS entry point (`src/event-loop.cjs`) produces the
guideline order instead:

```text
1 sync start
2 sync inside async fn (before first await)
2b sync end
3 nextTick
4 microtask: promise.then
5 microtask: queueMicrotask
5b microtask: after await
6 macrotask: setTimeout 0
7 macrotask: setImmediate
```

**Why the difference?** An ESM entry point is evaluated inside a
promise/microtask job (needed for top-level `await`), so the queued Promise
microtasks drain before Node returns to the `process.nextTick` queue. A CJS
entry point runs as ordinary synchronous code, so nextTick is drained first.
The `setTimeout(0)` vs `setImmediate` order is also not guaranteed from the
main module because the timer (timers phase) may not be due before
`setImmediate` (check phase) runs.

`src/starvation.js` shows a self-replenishing microtask loop delaying a ready
`setTimeout(0)` callback until all microtasks have drained.

See [`NOTES.md`](./NOTES.md) for the full predicted-vs-actual table and short
answers.

### Part D — Closures and classes

- `makeCounter()` keeps `count` private in a closure.
- `memoize()` caches by argument identity, supports multiple arguments, and
  correctly caches `undefined`/falsy results.
- `TaskQueue` uses private instance and static fields (`#items`,
  `static #created`) and runs tasks sequentially.

## Bonus — AbortSignal

`retry` and `withTimeout` are cancellable:

```js
const controller = new AbortController();

const pending = retry(loadUser, {
  retries: 3,
  signal: controller.signal,
});

// Cancel an in-flight attempt or the backoff delay.
controller.abort();
```

`retry` also passes `{ signal }` to the task as its second argument, so
cooperative work can cancel its own I/O. See `test/abort.test.js` for
pre-aborted signals, in-flight cancellation, backoff cancellation and custom
abort reasons.

## Test result

```text
# tests 32
# pass 32
# fail 0
```

Captured output and terminal screenshots are in [`docs/`](./docs):

- `npm-test.txt` / `npm-test.png`
- `event-loop.txt` / `event-loop.png`
- `event-loop-cjs.txt` / `event-loop-cjs.png`
- `starvation.txt` / `starvation.png`
- `npm-start.txt`

## Submission checklist

- [x] `js-fundamentals/` with `src/`, `test/`, and `package.json` using
      `"type": "module"`
- [x] ESM setup and CJS interop (`legacy.cjs` + `createRequire`)
- [x] `sleep`, `retry`, `withTimeout`, `pool` with tests
- [x] Event-loop script, CJS comparison, and starvation demo
- [x] Predicted vs actual ordering and explanations in `NOTES.md`
- [x] Closures and a class with private fields, with tests
- [x] Short answers in `NOTES.md`
- [x] Bonus `AbortSignal` support for `retry` and `withTimeout`
- [x] `npm test` passing
- [x] Terminal output screenshots in `docs/`
