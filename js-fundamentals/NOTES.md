# NOTES — Assignment 1.1 (Advanced JavaScript)

Environment used for the recorded output:

- Node.js `v22.15.0`
- npm `10.9.2`
- Windows 11, PowerShell

---

## Part C — Event loop: predicted vs actual

### Prediction (before running)

The guide's model says the `process.nextTick` queue is drained before the
Promise microtask queue, so my prediction was:

1. `1 sync start`
2. `2 sync inside async fn (before first await)`
3. `2b sync end`
4. `3 nextTick`
5. `4 microtask: promise.then`
6. `5 microtask: queueMicrotask`
7. `5b microtask: after await`
8. `6 macrotask: setTimeout 0` (or `7` — order is not guaranteed)
9. `7 macrotask: setImmediate` (or `6`)

Reasoning for the first seven lines:

- Normal synchronous code runs first: lines 1, 2 and 2b. The body of an
  `async` function runs synchronously until its first `await`.
- `Promise.resolve().then(...)`, `queueMicrotask(...)` and the continuation
  after `await null` are all queued as **microtasks**.
- `process.nextTick(...)` is queued in Node's separate nextTick queue.
- `setTimeout(..., 0)` and `setImmediate(...)` are **macrotasks** and must wait
  until all synchronous code and all microtasks have finished.

### Actual output on Node 22.15.0

`node src/event-loop.js` (ESM entry point):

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

| Position | Predicted | Actual (ESM) |
| --- | --- | --- |
| 1 | `1 sync start` | `1 sync start` |
| 2 | `2 sync inside async fn` | `2 sync inside async fn` |
| 3 | `2b sync end` | `2b sync end` |
| 4 | `3 nextTick` | `4 microtask: promise.then` |
| 5 | `4 microtask: promise.then` | `5 microtask: queueMicrotask` |
| 6 | `5 microtask: queueMicrotask` | `5b microtask: after await` |
| 7 | `5b microtask: after await` | `3 nextTick` |
| 8 | `6 setTimeout 0` / `7 setImmediate` | `7 macrotask: setImmediate` |
| 9 | `7 setImmediate` / `6 setTimeout 0` | `6 macrotask: setTimeout 0` |

Two predictions were wrong:

1. **`process.nextTick` ran after the Promise microtasks, not before them.**
2. **`setImmediate` ran before `setTimeout(0)`.**

### Why `nextTick` came after the Promise microtasks in ESM

This is the most interesting result. In a CommonJS entry point, the main module
is evaluated as ordinary synchronous code. When it finishes, Node drains the
nextTick queue first and then the Promise microtask queue, so `3 nextTick`
appears before `4`, `5` and `5b`.

An ES module entry point is different: Node evaluates it through its ESM
loader as part of a promise/microtask job (this is what makes top-level
`await` possible). The module body is therefore already running inside a
microtask checkpoint. When that code queues `process.nextTick(...)`, Node
finishes draining the current microtask queue — including `4`, `5` and `5b` —
before it returns to the nextTick queue. That is why `3 nextTick` appears
after `5b`.

The CommonJS twin in `src/event-loop.cjs` proves the context matters:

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

So the guide's statement “`process.nextTick` runs even before promise
microtasks” is true for the usual CJS/main-script context, but an ESM entry
point changes which queue Node is already draining. This is a useful reminder
that event-loop order depends on the current execution context, not only on
the API used.

### Why `setTimeout(0)` and `setImmediate` can swap

`setTimeout(0)` is clamped to a minimum delay (about 1 ms) and its callback
runs in the **timers** phase. `setImmediate` runs in the **check** phase. From
the main module, the event loop may reach the check phase before the timer is
due, especially when module startup/evaluation takes less than the timer
delay. When that happens, `setImmediate` runs first; when the timer is already
due, `setTimeout` runs first. The order is therefore not guaranteed from the
main module. Inside an I/O callback the picture is stable: `setImmediate`
always runs before timers in the next loop iteration.

On this machine the ESM run consistently produced `setImmediate` first, while
the CJS twin consistently produced `setTimeout` first. The test suite only
requires both to come after all synchronous code and microtasks, because the
relative order is not part of the guarantee.

### Starvation demo

`node src/starvation.js`:

```text
microtasks done
timer fired after 40ms (delayed by 100001 spin iterations)
```

A `setTimeout(..., 0)` callback was ready almost immediately, but `spin()`
kept adding another microtask before the previous one finished. The event loop
cannot move to the timers phase while a microtask queue is being drained, so
the timer waited until all 100,000 queued microtasks (100,001 calls to `spin`)
had run. The exact millisecond count depends on the machine; the ordering does
not. This is why a long or recursive microtask chain can starve timers and I/O.

---

## Short answers

### 1. Two differences between CommonJS and ES Modules

1. **Syntax and loading:** CJS uses `require()` and `module.exports` and loads
   modules synchronously at runtime. ESM uses static `import`/`export`
   declarations that are analyzed and linked before evaluation, which enables
   async loading, top-level `await`, live bindings and tree-shaking.
2. **Module globals:** CJS provides `__dirname`, `__filename`, `require`,
   `module` and `exports`. ESM does not have those by default; it uses
   `import.meta.url` / `import.meta.dirname` and must use
   `createRequire(import.meta.url)` when it needs to load a CJS module.

A third practical difference: ESM is always strict mode, while CJS is not
unless `'use strict'` is added.

### 2. Why `await` does not block the thread

`await` suspends only the current `async` function. The function returns a
Promise to its caller, and control goes back to the event loop, which can run
other JavaScript, timers and I/O. When the awaited Promise settles, the rest of
the `async` function is scheduled as a microtask and resumes. JavaScript is
still single-threaded, so CPU-bound synchronous work *can* block the thread;
`await` itself only pauses a function, it does not block execution globally.

### 3. Why microtasks run before `setTimeout(..., 0)`

After the current script or macrotask finishes, the engine drains the entire
microtask queue — including microtasks queued by other microtasks — before it
starts the next macrotask. `setTimeout` always schedules a macrotask in the
timers phase (with `0` clamped to about 1 ms), so its callback cannot run until
that microtask drain is complete. This preserves Promise ordering: chained
`.then`/`await` continuations are not interleaved with timers.

---

## Bonus — AbortSignal support

`retry()` and `withTimeout()` accept an `AbortSignal`:

```js
const controller = new AbortController();

const result = await retry(loadUser, {
  retries: 3,
  signal: controller.signal,
});

// later, if the user navigates away
controller.abort();
```

- `retry(fn, { signal })` checks the signal before every attempt, races the
  in-flight attempt against an abort, and aborts the exponential-backoff
  `sleep`. It also passes `{ signal }` to `fn` as its second argument, so the
  task itself can cancel its own I/O.
- `withTimeout(promise, ms, { signal })` (or `withTimeout(promise, ms, signal)`)
  rejects immediately on abort and removes its timeout and abort listeners when
  either side wins. A Promise is not cancellable by itself, so callers should
  create the underlying work with the same signal if they want the work itself
  to stop.
- `sleep(ms, { signal })` and `pool(tasks, limit, { signal })` also support
  cancellation as a small extra.

Abort tests are in `test/abort.test.js` and cover pre-aborted signals,
in-flight attempts, backoff delays, caller-supplied abort reasons, and the
listener/timer cleanup path.
