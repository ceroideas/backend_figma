import React from 'react';
import { useTheme } from '../../theme/ThemeContext';
import { LegendSwatch } from './LegendSwatch';
import type { LegendShape } from './LegendSwatch';

/** Fixed width reserved for the legend panel in side layouts */
export const LEGEND_WIDTH = 120;

/** Height reserved for top/bottom legend rows */
export const LEGEND_HEIGHT = 36;

export type { LegendShape };

export interface LegendItem {
  key: string;
  label: string;
  color: string;
  /** Per-item shape override. Falls back to the component-level `shape` prop. */
  shape?: LegendShape;
  /** Secondary color for dual-color shapes like 'line-dot' or 'gradient' */
  secondaryColor?: string;
  /** Stroke dash pattern for 'dashed-line' shape */
  dashArray?: string;
}

export interface InteractiveLegendProps {
  items: LegendItem[];
  isVisible: (key: string) => boolean;
  onToggle: (key: string) => void;
  /** Global fallback icon shape. Default: 'square' */
  shape?: LegendShape;
  /** Where to place the legend relative to the chart. Default: 'right' */
  position?: 'top' | 'bottom' | 'left' | 'right';
  /** Overlay on top of chart content vs. push chart aside. Default: false */
  overlay?: boolean;
  /** Horizontal alignment when position is top/bottom. Default: 'center' */
  align?: 'start' | 'center' | 'end';
  /** Maximum columns for horizontal wrapping (position top/bottom). Default: unlimited */
  maxColumns?: number;
}

const legendFocusStyle = `
  .legend-btn:focus { outline: none; }
  .legend-btn:focus-visible {
    outline: 2px solid currentColor;
    outline-offset: 2px;
  }
  @media (hover: hover) {
    .legend-btn:hover { background: rgba(0,0,0,0.04); }
  }
`;

export function InteractiveLegend({
  items,
  isVisible,
  onToggle,
  shape = 'square',
  position = 'right',
  overlay = false,
  align = 'center',
  maxColumns,
}: InteractiveLegendProps) {
  const { tokens } = useTheme();

  const isHorizontal = position === 'top' || position === 'bottom';

  const alignMap = { start: 'flex-start', center: 'center', end: 'flex-end' } as const;

  const containerStyle: React.CSSProperties = isHorizontal
    ? {
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: alignMap[align],
        gap: 0,
        padding: '4px 8px',
        width: '100%',
        ...(maxColumns ? { maxWidth: maxColumns * 120 } : {}),
        ...(overlay
          ? {
              position: 'absolute',
              [position === 'top' ? 'top' : 'bottom']: 0,
              left: 0,
              right: 0,
              zIndex: tokens.zIndex.legend,
            }
          : {}),
      }
    : {
        width: LEGEND_WIDTH,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 0,
        paddingTop: 32,
        paddingLeft: 4,
        overflow: 'hidden',
        ...(overlay
          ? {
              position: 'absolute',
              [position === 'right' ? 'right' : 'left']: 0,
              top: 0,
              zIndex: tokens.zIndex.legend,
            }
          : {}),
      };

  return (
    <div
      style={{
        ...containerStyle,
        fontFamily: tokens.fonts.ui,
        fontSize: 11,
        lineHeight: '18px',
        userSelect: 'none',
      }}
    >
      <style>{legendFocusStyle}</style>
      {items.map((item) => {
        const visible = isVisible(item.key);
        const itemShape = item.shape || shape;
        return (
          <button
            key={item.key}
            className="legend-btn"
            onClick={() => onToggle(item.key)}
            aria-pressed={visible}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '1px 6px',
              minHeight: 20,
              border: 'none',
              background: 'none',
              cursor: 'pointer',
              borderRadius: 3,
              transition: 'opacity 150ms ease-out, background 150ms ease-out',
              opacity: visible ? 1 : 0.4,
            }}
          >
            <LegendSwatch
              shape={itemShape}
              color={item.color}
              secondaryColor={item.secondaryColor}
              dashArray={item.dashArray}
            />
            <span
              style={{
                color: tokens.colors.textSecondary,
                textDecoration: visible ? 'none' : 'line-through',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
