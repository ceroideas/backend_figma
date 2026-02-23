import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSeriesToggle } from '../useSeriesToggle';

describe('useSeriesToggle', () => {
  it('starts with all series visible', () => {
    const { result } = renderHook(() => useSeriesToggle(['a', 'b', 'c']));
    expect(result.current.visibleKeys).toEqual(['a', 'b', 'c']);
    expect(result.current.isVisible('a')).toBe(true);
  });

  it('can toggle a series off', () => {
    const { result } = renderHook(() => useSeriesToggle(['a', 'b', 'c']));
    act(() => result.current.toggleSeries('b'));
    expect(result.current.isVisible('b')).toBe(false);
    expect(result.current.visibleKeys).toEqual(['a', 'c']);
  });

  it('can toggle a series back on', () => {
    const { result } = renderHook(() => useSeriesToggle(['a', 'b', 'c']));
    act(() => result.current.toggleSeries('b'));
    act(() => result.current.toggleSeries('b'));
    expect(result.current.isVisible('b')).toBe(true);
  });

  it('prevents hiding all series', () => {
    const { result } = renderHook(() => useSeriesToggle(['a', 'b']));
    act(() => result.current.toggleSeries('a'));
    // 'a' is hidden, 'b' visible — trying to hide 'b' should fail
    act(() => result.current.toggleSeries('b'));
    expect(result.current.isVisible('b')).toBe(true);
    expect(result.current.visibleKeys).toEqual(['b']);
  });

  it('maintains stable reference when allKeys does not change', () => {
    const keys = ['x', 'y'] as const;
    const { result, rerender } = renderHook(
      ({ k }) => useSeriesToggle(k),
      { initialProps: { k: keys } },
    );
    const first = result.current.visibleKeys;
    rerender({ k: keys });
    expect(result.current.visibleKeys).toBe(first);
  });
});
