import { useState, useCallback, useRef, useEffect } from 'react';
import { axisDefaults } from '../components/axes/axisDefaults';

export interface AxisTooltipState {
  text: string;
  x: number;
  y: number;
}

/**
 * Independent tooltip state for axis labels.
 * Uses plain useState so it never conflicts with @visx/tooltip's useTooltip.
 *
 * Design engineering features:
 * - Enter delay prevents accidental activation on mouse brush-past
 * - Sequential "warm" state: moving between labels skips delay after first tooltip
 * - Touch-safe: ignores hover events triggered by touch/tap
 */
export function useAxisLabelTooltip() {
  const [tooltip, setTooltip] = useState<AxisTooltipState | null>(null);
  const enterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const warmTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isWarmRef = useRef(false);
  const isTouchRef = useRef(false);
  const touchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Track touch events to suppress hover on touch devices
  const markTouch = useCallback(() => {
    isTouchRef.current = true;
    if (touchTimerRef.current) clearTimeout(touchTimerRef.current);
    touchTimerRef.current = setTimeout(() => { isTouchRef.current = false; touchTimerRef.current = null; }, 500);
  }, []);

  const showAxisTooltip = useCallback(
    (text: string, x: number, y: number) => {
      // Suppress if this hover was triggered by a touch event
      if (isTouchRef.current) return;

      // Clear any pending enter timer
      if (enterTimerRef.current) {
        clearTimeout(enterTimerRef.current);
        enterTimerRef.current = null;
      }

      // Clear warm-window timer (user is still browsing labels)
      if (warmTimerRef.current) {
        clearTimeout(warmTimerRef.current);
        warmTimerRef.current = null;
      }

      const delay = isWarmRef.current ? 0 : axisDefaults.tooltipEnterDelay;

      if (delay === 0) {
        setTooltip({ text, x, y });
        isWarmRef.current = true;
      } else {
        enterTimerRef.current = setTimeout(() => {
          setTooltip({ text, x, y });
          isWarmRef.current = true;
          enterTimerRef.current = null;
        }, delay);
      }
    },
    [],
  );

  const hideAxisTooltip = useCallback(() => {
    // Cancel pending show
    if (enterTimerRef.current) {
      clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }

    setTooltip(null);

    // Start warm-window countdown
    warmTimerRef.current = setTimeout(() => {
      isWarmRef.current = false;
      warmTimerRef.current = null;
    }, axisDefaults.tooltipWarmWindow);
  }, []);

  /** Ready-to-pass callback for SmartAxisBottom/SmartAxisLeft `onLabelTooltip` prop. */
  const onLabelTooltip = useCallback(
    (state: { text: string; x: number; y: number } | null) => {
      if (state) {
        showAxisTooltip(state.text, state.x, state.y);
      } else {
        hideAxisTooltip();
      }
    },
    [showAxisTooltip, hideAxisTooltip],
  );

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (enterTimerRef.current) clearTimeout(enterTimerRef.current);
      if (warmTimerRef.current) clearTimeout(warmTimerRef.current);
      if (touchTimerRef.current) clearTimeout(touchTimerRef.current);
    };
  }, []);

  return {
    axisTooltip: tooltip,
    showAxisTooltip,
    hideAxisTooltip,
    onLabelTooltip,
    /** Call this from onTouchStart on the chart wrapper to suppress hover tooltips on touch */
    markTouch,
  } as const;
}
