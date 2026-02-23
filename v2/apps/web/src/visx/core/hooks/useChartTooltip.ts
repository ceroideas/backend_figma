import { useState, useCallback } from 'react';
import { useTooltip } from '@visx/tooltip';
import { localPoint } from '@visx/event';

export type TooltipMode = 'follow' | 'fixed';

/** Snap-to-point position: tooltip anchors to the data point, not the cursor. */
export interface TooltipPosition {
  left: number;
  top: number;
}

interface UseChartTooltipOptions {
  offsetX?: number;
  offsetY?: number;
  /** 'follow': tooltip tracks cursor. 'fixed': tooltip stays in a fixed corner. Default 'follow'. */
  mode?: TooltipMode;
}

export function useChartTooltip<T, K = number>(options?: UseChartTooltipOptions) {
  const offsetX = options?.offsetX ?? 10;
  const offsetY = options?.offsetY ?? -10;
  const mode: TooltipMode = options?.mode ?? 'follow';

  const [hoveredKey, setHoveredKey] = useState<K | null>(null);
  const {
    tooltipData,
    tooltipLeft,
    tooltipTop,
    tooltipOpen,
    showTooltip,
    hideTooltip,
  } = useTooltip<T>();

  /**
   * Show tooltip for a data point.
   *
   * **Preferred (snap-to-point):** Pass `position` to anchor the tooltip at the
   * data point. `TooltipWithBounds` handles boundary-aware repositioning
   * (flips left/right/up/down when there's no room).
   *
   * ```ts
   * handleMouseMove(event, key, data, {
   *   left: xScale(d.date) + margin.left,
   *   top:  yScale(d.value) + margin.top,
   * });
   * ```
   *
   * **Cursor-following (legacy):** Omit `position` and the tooltip tracks the mouse.
   */
  const handleMouseMove = useCallback(
    (event: React.MouseEvent | React.TouchEvent, key: K, data: T, position?: TooltipPosition) => {
      setHoveredKey(key);

      if (position) {
        // Snap-to-point: tooltip anchored at provided coordinates
        showTooltip({
          tooltipData: data,
          tooltipLeft: position.left,
          tooltipTop: position.top,
        });
      } else if (mode === 'fixed') {
        showTooltip({ tooltipData: data, tooltipLeft: 0, tooltipTop: 0 });
      } else {
        // Cursor-following fallback
        const point = localPoint(event);
        if (!point) return;
        showTooltip({
          tooltipData: data,
          tooltipLeft: point.x + offsetX,
          tooltipTop: point.y + offsetY,
        });
      }
    },
    [showTooltip, offsetX, offsetY, mode],
  );

  const handleMouseLeave = useCallback(() => {
    setHoveredKey(null);
    hideTooltip();
  }, [hideTooltip]);

  /**
   * Snap-to-point: show tooltip anchored at explicit coordinates.
   * Bypasses all event-based logic — no localPoint, no offsets.
   * Use this for charts where the tooltip should lock onto the data point.
   *
   * ```ts
   * showAtPoint(idx, datum, {
   *   left: xScale(d.date) + margin.left,
   *   top:  yScale(d.value) + margin.top,
   * });
   * ```
   */
  const showAtPoint = useCallback(
    (key: K, data: T, position: TooltipPosition) => {
      setHoveredKey(key);
      showTooltip({
        tooltipData: data,
        tooltipLeft: position.left,
        tooltipTop: position.top,
      });
    },
    [showTooltip],
  );

  return {
    hoveredKey,
    /** @deprecated Use hoveredKey instead */
    hoveredIndex: hoveredKey,
    handleMouseMove,
    handleMouseLeave,
    /** Snap tooltip to an explicit position. Preferred over handleMouseMove for data-point snapping. */
    showAtPoint,
    tooltipProps: { tooltipOpen, tooltipData, tooltipLeft, tooltipTop, mode },
    showTooltip,
    hideTooltip,
  };
}
