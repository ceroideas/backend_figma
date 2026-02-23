import { useState, useCallback, useMemo, useRef } from 'react';

function useShallowArray<T>(arr: readonly T[]): readonly T[] {
  const ref = useRef(arr);
  const prev = ref.current;
  if (prev.length !== arr.length || prev.some((v, i) => v !== arr[i])) {
    ref.current = arr;
  }
  return ref.current;
}

export function useSeriesToggle<K extends string>(allKeys: readonly K[]) {
  const stableKeys = useShallowArray(allKeys);
  const [hiddenSeries, setHiddenSeries] = useState<Set<K>>(new Set());

  const toggleSeries = useCallback((key: string) => {
    setHiddenSeries((prev) => {
      const next = new Set(prev);
      const k = key as K;
      if (next.has(k)) {
        next.delete(k);
      } else {
        // Don't allow hiding all series
        if (next.size >= stableKeys.length - 1) return prev;
        next.add(k);
      }
      return next;
    });
  }, [stableKeys.length]);

  const isVisible = useCallback(
    (key: string) => !hiddenSeries.has(key as K),
    [hiddenSeries],
  );

  const visibleKeys = useMemo(
    () => stableKeys.filter((k) => !hiddenSeries.has(k)),
    [stableKeys, hiddenSeries],
  );

  return { hiddenSeries, toggleSeries, isVisible, visibleKeys } as const;
}
