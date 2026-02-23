import type { ChartThemeConfig } from './themeTypes';
import type { CSSProperties } from 'react';

/**
 * Build the tooltip style object from chart theme config.
 * Replaces ~237 inline tooltip style blocks across chart components.
 */
export function getTooltipStyles(ct: ChartThemeConfig): CSSProperties {
  return {
    position: 'absolute' as const,
    pointerEvents: 'none' as const,
    zIndex: 300, // tokens.zIndex.tooltip — above zoom controls (10) and legend (5)
    background: ct.tooltip.bg,
    border: `1px solid ${ct.tooltip.border}`,
    borderRadius: ct.tooltip.borderRadius,
    padding: '8px 12px',
    fontSize: ct.tooltip.fontSize,
    fontFamily: ct.tooltip.fontFamily,
    color: ct.tooltip.color,
    boxShadow: ct.tooltip.boxShadow,
    lineHeight: 1.5,
    fontVariantNumeric: 'tabular-nums',
    willChange: 'transform',
    transition: 'opacity 150ms ease-out',
  };
}
