import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);

const scriptPath = (name) =>
  fileURLToPath(new URL(`../src/${name}`, import.meta.url));

test('ESM event-loop demo drains promise microtasks before nextTick', async () => {
  const { stdout } = await execFileAsync(process.execPath, [
    scriptPath('event-loop.js'),
  ]);

  const lines = stdout.trim().split(/\r?\n/);

  assert.equal(lines.length, 9);
  assert.deepEqual(lines.slice(0, 6), [
    '1 sync start',
    '2 sync inside async fn (before first await)',
    '2b sync end',
    '4 microtask: promise.then',
    '5 microtask: queueMicrotask',
    '5b microtask: after await',
  ]);

  // The ESM entry point itself is evaluated inside a microtask. On Node 22
  // that lets the promise microtasks drain before the nextTick queue.
  assert.equal(lines[6], '3 nextTick');

  // setTimeout(0) and setImmediate may run in either order from the main
  // module, but both must come after all sync code, nextTick and microtasks.
  assert.deepEqual(lines.slice(7).sort(), [
    '6 macrotask: setTimeout 0',
    '7 macrotask: setImmediate',
  ]);
});

test('CJS event-loop twin drains nextTick before promise microtasks', async () => {
  const { stdout } = await execFileAsync(process.execPath, [
    scriptPath('event-loop.cjs'),
  ]);

  const lines = stdout.trim().split(/\r?\n/);

  assert.equal(lines.length, 9);
  assert.deepEqual(lines.slice(0, 7), [
    '1 sync start',
    '2 sync inside async fn (before first await)',
    '2b sync end',
    '3 nextTick',
    '4 microtask: promise.then',
    '5 microtask: queueMicrotask',
    '5b microtask: after await',
  ]);

  assert.deepEqual(lines.slice(7).sort(), [
    '6 macrotask: setTimeout 0',
    '7 macrotask: setImmediate',
  ]);
});

test('starvation demo drains microtasks before the timer fires', async () => {
  const { stdout } = await execFileAsync(process.execPath, [
    scriptPath('starvation.js'),
  ]);

  const lines = stdout.trim().split(/\r?\n/);

  assert.deepEqual(lines[0], 'microtasks done');
  assert.match(
    lines[1],
    /^timer fired after \d+ms \(delayed by \d+ spin iterations\)$/,
  );
});
