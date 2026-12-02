/**
 * A counter whose state lives only in this closure. There is no public
 * `count` property, so callers must go through inc/dec/value.
 *
 * @param {number} [start]
 */
export function makeCounter(start = 0) {
  let count = start;

  return {
    inc: () => ++count,
    dec: () => --count,
    get value() {
      return count;
    },
  };
}

/**
 * Memoize a function. Arguments are compared by identity/value using nested
 * Maps, so this works for multiple arguments (including object arguments) and
 * also caches falsy or undefined results.
 *
 * @template {(...args: any[]) => any} F
 * @param {F} fn
 * @returns {F}
 */
export function memoize(fn) {
  if (typeof fn !== 'function') {
    throw new TypeError('memoize() expects a function');
  }

  const RESULT = Symbol('memoized result');
  const root = new Map();

  return function memoized(...args) {
    let node = root;

    for (const arg of args) {
      if (!node.has(arg)) node.set(arg, new Map());
      node = node.get(arg);
    }

    if (!node.has(RESULT)) {
      node.set(RESULT, fn.apply(this, args));
    }

    return node.get(RESULT);
  };
}
