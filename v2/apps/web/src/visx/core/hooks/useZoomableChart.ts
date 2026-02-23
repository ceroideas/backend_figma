import { useCallback, useRef, useEffect } from 'react';
import { useChartZoom } from './useChartZoom';
import type { ZoomableScale } from './useChartZoom';

interface ZoomableChartOptions {
  fullXDomain: [number, number];
  fullYDomain?: [number, number];
  /** Chart inner width — needed for AxisZoomStrip pixel→domain conversion */
  innerWidth: number;
}

/**
 * Convenience hook that wraps `useChartZoom` and eliminates the boilerplate
 * repeated across every zoom-enabled chart:
 *
 * 1. `handleStripBrush` — converts AxisZoomStrip pixel positions to domain values
 * 2. `handleZoomWheel` — normalises `offsetX`/`offsetY` from `getBoundingClientRect`,
 *    reads xScale from `scalesRef` so it can be set after the hook call
 * 3. `zoomContainerRef` — attach to the SVG or overlay element to enable
 *    non-passive wheel zoom (prevents page scroll while zooming)
 *
 * Usage:
 * ```
 * const zoom = useZoomableChart({ fullXDomain, innerWidth });
 * const xScale = scaleTime({ ... });
 * zoom.scalesRef.current = { xScale };
 * // ...
 * <svg ref={zoom.zoomContainerRef}>
 *   <rect onWheel={zoom.handleZoomWheel} />
 * </svg>
 * <AxisZoomStrip onBrushEnd={zoom.handleStripBrush} ... />
 * ```
 */
export function useZoomableChart(options: ZoomableChartOptions) {
  const zoom = useChartZoom(
    options.fullYDomain
      ? { fullXDomain: options.fullXDomain, fullYDomain: options.fullYDomain }
      : options.fullXDomain,
  );

  /** Mutable ref for scales — assign after scale creation each render */
  const scalesRef = useRef<{ xScale?: ZoomableScale; yScale?: ZoomableScale }>({});

  /** Ref to attach to the SVG/container element for non-passive wheel handling */
  const zoomContainerRef = useRef<SVGSVGElement | HTMLElement | null>(null);

  // Keep a stable ref to the latest handler params so the native listener stays current
  const handlerRef = useRef({
    handleWheel: zoom.handleWheel,
    xScale: scalesRef.current.xScale,
    fullXDomain: options.fullXDomain,
  });
  handlerRef.current = {
    handleWheel: zoom.handleWheel,
    xScale: scalesRef.current.xScale,
    fullXDomain: options.fullXDomain,
  };

  // Attach non-passive native wheel listener to prevent page scroll during zoom
  useEffect(() => {
    const el = zoomContainerRef.current;
    if (!el) return;

    const onWheel = (evt: Event) => {
      const event = evt as globalThis.WheelEvent;
      event.preventDefault();
      const rect = (el as Element).getBoundingClientRect();
      const offsetX = event.clientX - rect.left;
      const offsetY = event.clientY - rect.top;
      handlerRef.current.handleWheel(
        { deltaX: event.deltaX, deltaY: event.deltaY, shiftKey: event.shiftKey, offsetX, offsetY } as WheelEvent,
        scalesRef.current.xScale,
        handlerRef.current.fullXDomain,
      );
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []); // Stable — uses handlerRef for current values

  /** Ready-made handler for AxisZoomStrip `onBrushEnd` — converts pixel to domain */
  const handleStripBrush = useCallback(
    (domain: { x0: number; x1: number }) => {
      const iw = options.innerWidth;
      if (!iw || iw <= 0) return;
      const [fMin, fMax] = options.fullXDomain;
      const fRange = fMax - fMin;
      zoom.handleBrushChange({
        x0: fMin + (domain.x0 / iw) * fRange,
        x1: fMin + (domain.x1 / iw) * fRange,
      });
    },
    [options.fullXDomain, options.innerWidth, zoom.handleBrushChange],
  );

  /** Ready-made handler for overlay `onWheel` — reads xScale from scalesRef.
   * Note: React registers wheel as passive, so this cannot preventDefault.
   * Prefer using `zoomContainerRef` on the SVG element for proper scroll prevention.
   */
  const handleZoomWheel = useCallback(
    (event: React.WheelEvent<SVGRectElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const offsetX = event.clientX - rect.left;
      const offsetY = event.clientY - rect.top;
      zoom.handleWheel(
        { deltaX: event.nativeEvent.deltaX, deltaY: event.nativeEvent.deltaY, shiftKey: event.nativeEvent.shiftKey, offsetX, offsetY } as WheelEvent,
        scalesRef.current.xScale,
        options.fullXDomain,
      );
    },
    [zoom.handleWheel, options.fullXDomain],
  );

  return {
    ...zoom,
    scalesRef,
    zoomContainerRef,
    handleStripBrush,
    handleZoomWheel,
  };
}
