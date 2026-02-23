import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useChartZoom } from '../useChartZoom';

describe('useChartZoom', () => {
  it('starts with no zoom', () => {
    const { result } = renderHook(() => useChartZoom([0, 100]));
    expect(result.current.isZoomed).toBe(false);
    expect(result.current.xZoomDomain).toBeNull();
    expect(result.current.yZoomDomain).toBeNull();
  });

  it('can set X zoom via brush', () => {
    const { result } = renderHook(() => useChartZoom([0, 100]));
    act(() => result.current.handleXBrushChange({ x0: 20, x1: 60 }));
    expect(result.current.isXZoomed).toBe(true);
    expect(result.current.xZoomDomain).toEqual([20, 60]);
  });

  it('ignores tiny brush ranges', () => {
    const { result } = renderHook(() => useChartZoom([0, 100]));
    act(() => result.current.handleXBrushChange({ x0: 50, x1: 50 }));
    expect(result.current.isXZoomed).toBe(false);
  });

  it('resets zoom to null', () => {
    const { result } = renderHook(() => useChartZoom([0, 100]));
    act(() => result.current.handleXBrushChange({ x0: 20, x1: 60 }));
    act(() => result.current.resetZoom());
    expect(result.current.isZoomed).toBe(false);
    expect(result.current.xZoomDomain).toBeNull();
  });

  it('autoFitY applies 5% padding', () => {
    const { result } = renderHook(() =>
      useChartZoom({ fullXDomain: [0, 100], fullYDomain: [0, 200] }),
    );
    act(() => result.current.autoFitY([10, 90]));
    expect(result.current.yZoomDomain).not.toBeNull();
    const [lo, hi] = result.current.yZoomDomain!;
    expect(lo).toBeCloseTo(6, 0);   // 10 - 4 = 6
    expect(hi).toBeCloseTo(94, 0);  // 90 + 4 = 94
  });

  it('autoFitY clamps to zero when option set and data >= 0', () => {
    const { result } = renderHook(() =>
      useChartZoom({ fullXDomain: [0, 100], fullYDomain: [0, 200] }),
    );
    act(() => result.current.autoFitY([5, 100], { clampToZero: true }));
    const [lo] = result.current.yZoomDomain!;
    expect(lo).toBeGreaterThanOrEqual(0);
  });

  it('zoomIn reduces domain range', () => {
    const { result } = renderHook(() => useChartZoom([0, 100]));
    act(() => result.current.zoomIn());
    expect(result.current.isXZoomed).toBe(true);
    const [lo, hi] = result.current.xZoomDomain!;
    expect(hi - lo).toBeLessThan(100);
  });

  it('can set Y zoom via brush', () => {
    const { result } = renderHook(() =>
      useChartZoom({ fullXDomain: [0, 100], fullYDomain: [0, 200] }),
    );
    act(() => result.current.handleYBrushChange({ y0: 30, y1: 80 }));
    expect(result.current.isYZoomed).toBe(true);
    expect(result.current.yZoomDomain).toEqual([30, 80]);
  });

  it('filterDataX returns full data when not zoomed', () => {
    const { result } = renderHook(() => useChartZoom([0, 100]));
    const data = [{ x: 10 }, { x: 50 }, { x: 90 }];
    expect(result.current.filterDataX(data, (d) => d.x)).toEqual(data);
  });
});
