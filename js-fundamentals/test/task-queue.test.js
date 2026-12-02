import assert from 'node:assert/strict';
import { test } from 'node:test';

import { sleep } from '../src/async-utils.js';
import { TaskQueue } from '../src/task-queue.js';

test('TaskQueue runs tasks in insertion order and clears itself', async () => {
  const queue = new TaskQueue('ordered');
  const order = [];

  const returned = queue
    .push(async () => {
      await sleep(10);
      order.push(1);
      return 'first';
    })
    .push(async () => {
      order.push(2);
      return 'second';
    });

  assert.equal(returned, queue);
  assert.equal(queue.size, 2);

  const results = await queue.runAll();

  assert.deepEqual(results, ['first', 'second']);
  assert.deepEqual(order, [1, 2]);
  assert.equal(queue.size, 0);
});

test('TaskQueue counts instances with a static private field', () => {
  const before = TaskQueue.created;

  new TaskQueue('one');
  new TaskQueue('two');

  assert.equal(TaskQueue.created, before + 2);
});

test('TaskQueue keeps its items private', () => {
  const queue = new TaskQueue('private');
  queue.push(async () => 'hidden');

  assert.equal(queue.items, undefined);
  assert.equal('#items' in queue, false);
});
