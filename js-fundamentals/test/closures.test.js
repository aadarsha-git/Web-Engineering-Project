import assert from 'node:assert/strict';
import { test } from 'node:test';

import { makeCounter, memoize } from '../src/closures.js';

test('makeCounter starts at 0 and increments/decrements', () => {
  const counter = makeCounter();

  assert.equal(counter.value, 0);
  assert.equal(counter.inc(), 1);
  assert.equal(counter.inc(), 2);
  assert.equal(counter.dec(), 1);
  assert.equal(counter.value, 1);
});

test('makeCounter supports a custom start and hides its state', () => {
  const counter = makeCounter(41);

  assert.equal(counter.inc(), 42);
  assert.equal(counter.value, 42);
  assert.equal(counter.count, undefined);
  assert.equal('count' in counter, false);
});

test('independent counters do not share state', () => {
  const first = makeCounter();
  const second = makeCounter(100);

  first.inc();
  first.inc();

  assert.equal(first.value, 2);
  assert.equal(second.value, 100);
});

test('memoize caches by argument and calls fn only once', () => {
  let calls = 0;
  const square = memoize((n) => {
    calls += 1;
    return n * n;
  });

  assert.equal(square(4), 16);
  assert.equal(square(4), 16);
  assert.equal(calls, 1);

  assert.equal(square(5), 25);
  assert.equal(calls, 2);
});

test('memoize supports multiple arguments', () => {
  let calls = 0;
  const add = memoize((a, b) => {
    calls += 1;
    return a + b;
  });

  assert.equal(add(1, 2), 3);
  assert.equal(add(1, 2), 3);
  assert.equal(calls, 1);

  assert.equal(add(1, 3), 4);
  assert.equal(calls, 2);
});

test('memoize caches undefined and other falsy results', () => {
  let undefinedCalls = 0;
  let zeroCalls = 0;

  const nothing = memoize(() => {
    undefinedCalls += 1;
    return undefined;
  });
  const zero = memoize((n) => {
    zeroCalls += 1;
    return n * 0;
  });

  assert.equal(nothing(), undefined);
  assert.equal(nothing(), undefined);
  assert.equal(undefinedCalls, 1);

  assert.equal(zero(7), 0);
  assert.equal(zero(7), 0);
  assert.equal(zeroCalls, 1);
});

test('memoize caches per object identity', () => {
  let calls = 0;
  const a = { id: 1 };
  const b = { id: 1 };
  const tag = memoize((object) => {
    calls += 1;
    return `seen-${object.id}`;
  });

  assert.equal(tag(a), 'seen-1');
  assert.equal(tag(a), 'seen-1');
  assert.equal(tag(b), 'seen-1');
  assert.equal(calls, 2);
});
