import React, { useEffect, useRef, useState } from 'react';
import type { AxisTooltipState } from '../../hooks/useAxisLabelTooltip';
import { useTheme } from '../../theme/ThemeContext';
import { axisDefaults } from './axisDefaults';

const REDUCED_MOTION_STYLE_ID = 'anlak-reduced-motion-tooltip';
function ReducedMotionStyles() {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (document.getElementById(REDUCED_MOTION_STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = REDUCED_MOTION_STYLE_ID;
    style.textContent = `@media (prefers-reduced-motion: reduce) { [role="tooltip"] { transition: none !important; transform: translate(-50%, -100%) !important; } }`;
    document.head.appendChild(style);
  }, []);
  return null;
}

interface AxisLabelTooltipProps {
  tooltip: AxisTooltipState | null;
}

/**
 * Axis label tooltip with polished enter/exit transitions.
 *
 * Design engineering:
 * - ease-out fade+translate for entrance (150ms)
 * - Faster exit (100ms)
 * - prefers-reduced-motion: disables all transitions
 * - Positioned via transform to avoid layout shift
 * - pointer-events: none so it never blocks chart interactions
 */
export function AxisLabelTooltip({ tooltip }: AxisLabelTooltipProps) {
  const { tokens, chartTheme } = useTheme();
  // Track the "last known" tooltip for exit animation
  const [visible, setVisible] = useState(false);
  const [rendered, setRendered] = useState<AxisTooltipState | null>(null);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (tooltip) {
      // Cancel pending unmount
      if (exitTimerRef.current) {
        clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
      setRendered(tooltip);
      // Trigger entrance on next frame so CSS transition fires
      rafRef.current = requestAnimationFrame(() => { rafRef.current = null; setVisible(true); });
    } else {
      // Start exit
      setVisible(false);
      exitTimerRef.current = setTimeout(() => {
        setRendered(null);
        exitTimerRef.current = null;
      }, axisDefaults.tooltipExitDuration);
    }

    return () => {
      if (exitTimerRef.current) {
        clearTimeout(exitTimerRef.current);
      }
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [tooltip]);

  if (!rendered) return null;

  return (
    <div
      role="tooltip"
      style={{
        position: 'absolute',
        left: rendered.x,
        top: rendered.y - 4,
        // Use transform for positioning — no layout shift
        transform: visible
          ? 'translate(-50%, -100%) translateY(0px)'
          : 'translate(-50%, -100%) translateY(4px)',
        opacity: visible ? 1 : 0,
        // Specify exact properties — never transition: all
        transition: visible
          ? `opacity ${axisDefaults.tooltipEnterDuration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94), transform ${axisDefaults.tooltipEnterDuration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`
          : `opacity ${axisDefaults.tooltipExitDuration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94), transform ${axisDefaults.tooltipExitDuration}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`,
        pointerEvents: 'none',
        background: chartTheme.tooltip.bg,
        // box-shadow border blends better than hard border
        boxShadow: `0 0 0 1px rgba(0,0,0,0.08), ${chartTheme.tooltip.boxShadow}`,
        borderRadius: chartTheme.tooltip.borderRadius,
        padding: '4px 8px',
        fontSize: chartTheme.tooltip.fontSize,
        fontFamily: chartTheme.tooltip.fontFamily,
        fontVariantNumeric: 'tabular-nums',
        color: chartTheme.tooltip.color,
        whiteSpace: 'nowrap',
        zIndex: tokens.zIndex.tooltip,
        willChange: 'transform, opacity',
      }}
    >
      {rendered.text}
      <ReducedMotionStyles />
    </div>
  );
}
