import { useCallback, useEffect, useState } from 'react';

/**
 * useState that persists to localStorage as JSON.
 * Merges stored objects over `initialValue` so new settings keys get defaults.
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw == null) return initialValue;
      const parsed = JSON.parse(raw);
      return isPlainObject(initialValue) && isPlainObject(parsed)
        ? { ...initialValue, ...parsed }
        : parsed;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or blocked (private mode): keep working in memory */
    }
  }, [key, value]);

  const update = useCallback(
    (next) => setValue((prev) => (typeof next === 'function' ? next(prev) : next)),
    [],
  );

  return [value, update];
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}
