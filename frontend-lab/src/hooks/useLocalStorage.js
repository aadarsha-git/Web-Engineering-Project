import { useEffect, useState } from 'react';

/**
 * Persist a piece of state in localStorage.
 *
 * The initializer is lazy so the value is only read on mount. Writes are
 * wrapped in try/catch because storage can be unavailable or full, and the
 * value can still be used in memory when persistence fails.
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) return JSON.parse(raw);
    } catch {
      // Fall through to the initial value.
    }

    return typeof initialValue === 'function' ? initialValue() : initialValue;
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Keep working in memory if storage is blocked.
    }
  }, [key, value]);

  return [value, setValue];
}
