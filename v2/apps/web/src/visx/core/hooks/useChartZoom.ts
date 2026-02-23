import React, { useState, useCallback, useMemo } from 'react';

/** Minimal interface for scales that support wheel-zoom inversion. */
export interface ZoomableScale {
  invert?: (v: number) => unknown;
  domain?: () => unknown[];
  range?: () => unknown[];
}

type ZoomDomain = [number, number] | null;

const ZOOM_FACTOR = 1.1;

/* ------------------------------------------------------------------ */
/*  Options-based API (new) vs array-based API (legacy)               */
/* ------------------------------------------------------------------ */

interface UseChartZoomOptions {
  fullXDomain: [number, number];
  fullYDomain?: [number, number];
}

/* ------------------------------------------------------------------ */
/*  Overload signatures                                                */
/* ------------------------------------------------------------------ */

export function useChartZoom(
  arg?: [number, number] | UseChartZoomOptions,
) {
  // Detect which overload was used
  const isOptions = arg !== undefined && !Array.isArray(arg);
  const fullXDomain: [number, number] | undefined = isOptions
    ? (arg as UseChartZoomOptions).fullXDomain
    : (arg as [number, number] | undefined);
  const fullYDomain: [number, number] | undefined = isOptions
    ? (arg as UseChartZoomOptions).fullYDomain
    : undefined;

  /* ---- X state ---- */
  const [xZoomDomain, setXZoomDomain] = useState<ZoomDomain>(null);
  const isXZoomed = xZoomDomain !== null;

  /* ---- Y state ---- */
  const [yZoomDomain, setYZoomDomain] = useState<ZoomDomain>(null);
  const isYZoomed = yZoomDomain !== null;

  const isZoomed = isXZoomed || isYZoomed;

  /* ---- Resets ---- */
  const resetXZoom = useCallback(() => setXZoomDomain(null), []);
  const resetYZoom = useCallback(() => setYZoomDomain(null), []);
  const resetZoom = useCallback(() => {
    setXZoomDomain(null);
    setYZoomDomain(null);
  }, []);

  /* ---- X brush ---- */
  const handleXBrushChange = useCallback(
    (domain: { x0: number; x1: number } | null) => {
      if (!domain) {
        setXZoomDomain(null);
        return;
      }
      const min = Math.min(domain.x0, domain.x1);
      const max = Math.max(domain.x0, domain.x1);
      if (max - min < 1e-9) return;
      setXZoomDomain([min, max]);
    },
    [],
  );

  /* ---- Y brush ---- */
  const handleYBrushChange = useCallback(
    (domain: { y0: number; y1: number } | null) => {
      if (!domain) {
        setYZoomDomain(null);
        return;
      }
      const min = Math.min(domain.y0, domain.y1);
      const max = Math.max(domain.y0, domain.y1);
      if (max - min < 1e-9) return;
      setYZoomDomain([min, max]);
    },
    [],
  );

  /* ---- Wheel zoom (axis-aware) ---- */
  const handleWheel = useCallback(
    (
      event: WheelEvent,
      scaleOrXScale: ZoomableScale | undefined,
      currentFullDomain: [number, number],
      yScale?: ZoomableScale,
    ) => {
      const dx = event.deltaX ?? 0;
      const dy = event.deltaY;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);

      // Horizontal scroll (Apple Magic Mouse / trackpad) → pan when zoomed
      if (absDx > absDy && absDx > 2) {
        if (!xZoomDomain) return; // nothing to pan
        const bounds = fullXDomain ?? currentFullDomain;
        if (!bounds) return;
        const [fullMin, fullMax] = bounds;
        const [curMin, curMax] = xZoomDomain;
        const domainRange = curMax - curMin;
        // Convert deltaX pixels to domain units using the scale's pixel range
        const pxWidth = scaleOrXScale?.range
          ? Math.abs(Number((scaleOrXScale.range() as number[])[1]) - Number((scaleOrXScale.range() as number[])[0]))
          : 600;
        const domainDelta = (dx / pxWidth) * domainRange;
        let newMin = curMin + domainDelta;
        let newMax = curMax + domainDelta;
        if (newMin < fullMin) {
          newMin = fullMin;
          newMax = fullMin + domainRange;
        }
        if (newMax > fullMax) {
          newMax = fullMax;
          newMin = fullMax - domainRange;
        }
        setXZoomDomain([newMin, newMax]);
        return;
      }

      // Ignore negligible vertical scroll (prevents erratic zoom from float noise)
      if (absDy < 1) return;

      // Shift+wheel = Y zoom when fullYDomain is provided
      if (event.shiftKey && fullYDomain) {
        const bounds = fullYDomain;
        const [fullMin, fullMax] = bounds;
        const [curMin, curMax] = yZoomDomain ?? bounds;
        const curRange = curMax - curMin;
        const factor = dy > 0 ? ZOOM_FACTOR : 1 / ZOOM_FACTOR;

        const cursorValue: number =
          yScale && typeof yScale.invert === 'function'
            ? Number(yScale.invert(event.offsetY))
            : curMin + curRange / 2;

        const cursorFraction = (cursorValue - curMin) / curRange;
        const newRange = curRange * factor;
        // Min-zoom guard for Y axis
        if (newRange < (fullMax - fullMin) * 0.01) return;
        let newMin = cursorValue - newRange * cursorFraction;
        let newMax = cursorValue + newRange * (1 - cursorFraction);

        if (newMin < fullMin) newMin = fullMin;
        if (newMax > fullMax) newMax = fullMax;

        if (newMin <= fullMin && newMax >= fullMax) {
          setYZoomDomain(null);
          return;
        }
        setYZoomDomain([newMin, newMax]);
        return;
      }

      // Vertical scroll = X-axis zoom in/out
      const bounds = fullXDomain ?? currentFullDomain;
      if (!bounds) return;
      const [fullMin, fullMax] = bounds;
      const [curMin, curMax] = xZoomDomain ?? bounds;
      const curRange = curMax - curMin;
      const factor = dy > 0 ? ZOOM_FACTOR : 1 / ZOOM_FACTOR;

      const cursorValue: number =
        scaleOrXScale && typeof scaleOrXScale.invert === 'function'
          ? Number(scaleOrXScale.invert(event.offsetX))
          : curMin + curRange / 2;

      const cursorFraction = (cursorValue - curMin) / curRange;
      const newRange = curRange * factor;
      // Min-zoom guard — prevent zooming to less than 1% of full range
      if (newRange < (fullMax - fullMin) * 0.01) return;
      let newMin = cursorValue - newRange * cursorFraction;
      let newMax = cursorValue + newRange * (1 - cursorFraction);

      if (newMin < fullMin) newMin = fullMin;
      if (newMax > fullMax) newMax = fullMax;

      if (newMin <= fullMin && newMax >= fullMax) {
        setXZoomDomain(null);
        return;
      }
      setXZoomDomain([newMin, newMax]);
    },
    [fullXDomain, fullYDomain, xZoomDomain, yZoomDomain],
  );

  /* ---- Wheel zoom (new multi-scale signature) ---- */
  const handleWheelMultiAxis = useCallback(
    (
      event: WheelEvent,
      scales: { xScale?: ZoomableScale; yScale?: ZoomableScale },
      fullDomains: { x?: [number, number]; y?: [number, number] },
    ) => {
      const yScale = scales.yScale;
      const zoomY = event.shiftKey && fullDomains.y && yScale;

      if (zoomY) {
        const bounds = fullDomains.y!;
        const [fullMin, fullMax] = bounds;
        const [curMin, curMax] = yZoomDomain ?? bounds;
        const curRange = curMax - curMin;
        const factor = event.deltaY > 0 ? ZOOM_FACTOR : 1 / ZOOM_FACTOR;

        const cursorValue: number =
          typeof yScale.invert === 'function'
            ? (yScale.invert(event.offsetY) as number)
            : curMin + curRange / 2;

        const cursorFraction = (cursorValue - curMin) / curRange;
        const newRange = curRange * factor;
        let newMin = cursorValue - newRange * cursorFraction;
        let newMax = cursorValue + newRange * (1 - cursorFraction);

        if (newMin < fullMin) newMin = fullMin;
        if (newMax > fullMax) newMax = fullMax;

        if (newMin <= fullMin && newMax >= fullMax) {
          setYZoomDomain(null);
          return;
        }
        setYZoomDomain([newMin, newMax]);
      } else {
        const bounds = fullDomains.x ?? fullXDomain;
        if (!bounds) return;
        const [fullMin, fullMax] = bounds;
        const [curMin, curMax] = xZoomDomain ?? bounds;
        const curRange = curMax - curMin;
        const factor = event.deltaY > 0 ? ZOOM_FACTOR : 1 / ZOOM_FACTOR;

        const xScale = scales.xScale;
        const cursorValue: number =
          xScale && typeof xScale.invert === 'function'
            ? Number(xScale.invert(event.offsetX))
            : curMin + curRange / 2;

        const cursorFraction = (cursorValue - curMin) / curRange;
        const newRange = curRange * factor;
        let newMin = cursorValue - newRange * cursorFraction;
        let newMax = cursorValue + newRange * (1 - cursorFraction);

        if (newMin < fullMin) newMin = fullMin;
        if (newMax > fullMax) newMax = fullMax;

        if (newMin <= fullMin && newMax >= fullMax) {
          setXZoomDomain(null);
          return;
        }
        setXZoomDomain([newMin, newMax]);
      }
    },
    [fullXDomain, fullYDomain, xZoomDomain, yZoomDomain],
  );

  /* ---- Data filter (X axis) ---- */
  const filterDataX = useCallback(
    <T,>(data: T[], getX: (d: T) => number | Date): T[] => {
      if (!xZoomDomain) return data;

      const [min, max] = xZoomDomain;

      let firstInside = -1;
      let lastInside = -1;

      for (let i = 0; i < data.length; i++) {
        const raw = getX(data[i]);
        const val = raw instanceof Date ? raw.getTime() : raw;
        if (val >= min && val <= max) {
          if (firstInside === -1) firstInside = i;
          lastInside = i;
        }
      }

      if (firstInside === -1) {
        let before = -1;
        let after = -1;
        for (let i = 0; i < data.length; i++) {
          const raw = getX(data[i]);
          const val = raw instanceof Date ? raw.getTime() : raw;
          if (val < min) before = i;
          if (val > max && after === -1) after = i;
        }
        if (before !== -1 && after !== -1) {
          return data.slice(before, after + 1);
        }
        return [];
      }

      const sliceStart = Math.max(0, firstInside - 1);
      const sliceEnd = Math.min(data.length - 1, lastInside + 1);

      return data.slice(sliceStart, sliceEnd + 1);
    },
    [xZoomDomain],
  );

  /* ---- Data filter (Y axis) ---- */
  const filterDataY = useCallback(
    <T,>(data: T[], getY: (d: T) => number): T[] => {
      if (!yZoomDomain) return data;
      const [min, max] = yZoomDomain;
      return data.filter((d) => {
        const val = getY(d);
        return val >= min && val <= max;
      });
    },
    [yZoomDomain],
  );

  /* ---- Pan (X axis) ---- */
  const handlePan = useCallback(
    (deltaPx: number, pxWidth: number) => {
      const bounds = fullXDomain;
      if (!bounds || !xZoomDomain) return;
      const [fullMin, fullMax] = bounds;
      const [curMin, curMax] = xZoomDomain;
      const domainRange = curMax - curMin;
      const domainDelta = (deltaPx / pxWidth) * domainRange;
      let newMin = curMin - domainDelta;
      let newMax = curMax - domainDelta;
      if (newMin < fullMin) {
        newMin = fullMin;
        newMax = fullMin + domainRange;
      }
      if (newMax > fullMax) {
        newMax = fullMax;
        newMin = fullMax - domainRange;
      }
      setXZoomDomain([newMin, newMax]);
    },
    [fullXDomain, xZoomDomain],
  );

  /* ---- Zoom in/out (X) ---- */
  const zoomIn = useCallback(() => {
    const bounds = fullXDomain;
    if (!bounds) return;
    const [curMin, curMax] = xZoomDomain ?? bounds;
    const range = curMax - curMin;
    const center = (curMin + curMax) / 2;
    const newRange = range / ZOOM_FACTOR;
    if (newRange < (bounds[1] - bounds[0]) * 0.01) return;
    setXZoomDomain([center - newRange / 2, center + newRange / 2]);
  }, [fullXDomain, xZoomDomain]);

  const zoomOut = useCallback(() => {
    if (!fullXDomain) return;
    const [fullMin, fullMax] = fullXDomain;
    const [curMin, curMax] = xZoomDomain ?? fullXDomain;
    const range = curMax - curMin;
    const center = (curMin + curMax) / 2;
    const newRange = range * ZOOM_FACTOR;
    let newMin = center - newRange / 2;
    let newMax = center + newRange / 2;
    if (newMin < fullMin) newMin = fullMin;
    if (newMax > fullMax) newMax = fullMax;
    if (newMin <= fullMin && newMax >= fullMax) {
      setXZoomDomain(null);
      return;
    }
    setXZoomDomain([newMin, newMax]);
  }, [fullXDomain, xZoomDomain]);

  /* ---- Zoom in/out (Y) ---- */
  const zoomYIn = useCallback(() => {
    if (!fullYDomain) return;
    const [curMin, curMax] = yZoomDomain ?? fullYDomain;
    const range = curMax - curMin;
    const center = (curMin + curMax) / 2;
    const newRange = range / ZOOM_FACTOR;
    if (newRange < (fullYDomain[1] - fullYDomain[0]) * 0.01) return;
    setYZoomDomain([center - newRange / 2, center + newRange / 2]);
  }, [fullYDomain, yZoomDomain]);

  const zoomYOut = useCallback(() => {
    if (!fullYDomain) return;
    const [fullMin, fullMax] = fullYDomain;
    const [curMin, curMax] = yZoomDomain ?? fullYDomain;
    const range = curMax - curMin;
    const center = (curMin + curMax) / 2;
    const newRange = range * ZOOM_FACTOR;
    let newMin = center - newRange / 2;
    let newMax = center + newRange / 2;
    if (newMin < fullMin) newMin = fullMin;
    if (newMax > fullMax) newMax = fullMax;
    if (newMin <= fullMin && newMax >= fullMax) {
      setYZoomDomain(null);
      return;
    }
    setYZoomDomain([newMin, newMax]);
  }, [fullYDomain, yZoomDomain]);

  /* ---- Auto-fit Y to visible data range ---- */
  const autoFitY = useCallback(
    (visibleYRange: [number, number], options?: { clampToZero?: boolean }) => {
      const [vMin, vMax] = visibleYRange;
      if (vMax - vMin < 1e-9) return;
      // Add 5% padding top and bottom
      const padding = (vMax - vMin) * 0.05;
      const lower = options?.clampToZero && vMin >= 0
        ? Math.max(0, vMin - padding)
        : vMin - padding;
      setYZoomDomain([lower, vMax + padding]);
    },
    [],
  );

  return {
    // X state
    xZoomDomain,
    setXZoomDomain,
    isXZoomed,
    handleXBrushChange,
    // Y state
    yZoomDomain,
    setYZoomDomain,
    isYZoomed,
    handleYBrushChange,
    autoFitY,
    // Combined
    isZoomed,
    resetZoom,
    resetXZoom,
    resetYZoom,
    // Handlers
    handleWheel,
    handleWheelMultiAxis,
    handlePan,
    // Data filters
    filterDataX,
    filterDataY,
    // Zoom in/out
    zoomIn,
    zoomOut,
    zoomYIn,
    zoomYOut,
    // Backward-compat aliases
    zoomDomain: xZoomDomain,
    setZoomDomain: setXZoomDomain,
    handleBrushChange: handleXBrushChange,
    filterData: filterDataX,
    fullDomain: fullXDomain ?? null,
  } as const;
}

/** Return type of `useChartZoom` */
export type UseChartZoomReturn = Readonly<{
  xZoomDomain: [number, number] | null;
  setXZoomDomain: React.Dispatch<React.SetStateAction<[number, number] | null>>;
  isXZoomed: boolean;
  handleXBrushChange: (domain: { x0: number; x1: number } | null) => void;
  yZoomDomain: [number, number] | null;
  setYZoomDomain: React.Dispatch<React.SetStateAction<[number, number] | null>>;
  isYZoomed: boolean;
  handleYBrushChange: (domain: { y0: number; y1: number } | null) => void;
  autoFitY: (visibleYRange: [number, number], options?: { clampToZero?: boolean }) => void;
  isZoomed: boolean;
  resetZoom: () => void;
  resetXZoom: () => void;
  resetYZoom: () => void;
  handleWheel: (event: WheelEvent, scaleOrXScale: ZoomableScale | undefined, currentFullDomain: [number, number], yScale?: ZoomableScale) => void;
  handleWheelMultiAxis: (event: WheelEvent, scales: { xScale?: ZoomableScale; yScale?: ZoomableScale }, fullDomains: { x?: [number, number]; y?: [number, number] }) => void;
  handlePan: (deltaPx: number, pxWidth: number) => void;
  filterDataX: <T>(data: T[], getX: (d: T) => number | Date) => T[];
  filterDataY: <T>(data: T[], getY: (d: T) => number) => T[];
  zoomIn: () => void;
  zoomOut: () => void;
  zoomYIn: () => void;
  zoomYOut: () => void;
  zoomDomain: [number, number] | null;
  setZoomDomain: React.Dispatch<React.SetStateAction<[number, number] | null>>;
  handleBrushChange: (domain: { x0: number; x1: number } | null) => void;
  filterData: <T>(data: T[], getX: (d: T) => number | Date) => T[];
  fullDomain: [number, number] | null;
}>;
