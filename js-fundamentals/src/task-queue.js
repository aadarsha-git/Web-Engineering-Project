/**
 * A small sequential task queue. Items live in a #private field, so the only
 * way to observe or drain the queue is through the public API.
 */
export class TaskQueue {
  #items = [];

  static #created = 0;

  /** @param {string} name */
  constructor(name) {
    this.name = name;
    TaskQueue.#created += 1;
  }

  static get created() {
    return TaskQueue.#created;
  }

  /** @param {() => Promise<unknown> | unknown} task */
  push(task) {
    this.#items.push(task);
    return this;
  }

  get size() {
    return this.#items.length;
  }

  /**
   * Run tasks one at a time, in insertion order, then empty the queue.
   * @returns {Promise<unknown[]>}
   */
  async runAll() {
    const results = [];

    for (const task of this.#items) {
      results.push(await task());
    }

    this.#items = [];
    return results;
  }
}
