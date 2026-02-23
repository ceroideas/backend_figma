import React, { useMemo } from 'react';
import { AxisBottom } from '@visx/axis';
import type { AxisScale, SharedAxisProps, TickRendererProps } from '@visx/axis/lib/types';
import { SmartTickLabel } from './SmartTickLabel';
import { AxisTitle } from './AxisTitle';
import { computeMaxLabelWidth } from './axisLabelUtils';
import type { FontStyle } from './axisLabelUtils';
import { axisDefaults } from './axisDefaults';
import { useTheme } from '../../theme/ThemeContext';

export interface SmartAxisBottomProps<Scale extends AxisScale> extends SharedAxisProps<Scale> {
  /** Inner chart width — required for per-tick width calculation */
  innerWidth: number;
  /** Inner chart height — used for title positioning */
  innerHeight?: number;
  /** Optional axis title (e.g. "Department") */
  title?: string;
  /** Style overrides for the title */
  titleProps?: {
    fill?: string;
    fontSize?: number;
    fontFamily?: string;
    fontWeight?: number | string;
  };
  /** Explicit max character length (overrides width-based calculation) */
  maxLabelLength?: number;
  /** Callback to show tooltip for truncated labels */
  onLabelTooltip?: (state: { text: string; x: number; y: number } | null) => void;
}

export function SmartAxisBottom<Scale extends AxisScale>({
  innerWidth,
  innerHeight,
  title,
  titleProps,
  maxLabelLength,
  onLabelTooltip,
  numTicks,
  tickLabelProps: userTickLabelProps,
  ...axisProps
}: SmartAxisBottomProps<Scale>) {
  const { chartTheme } = useTheme();
  // Extract font info from tickLabelProps
  const resolvedTickLabelProps = typeof userTickLabelProps === 'function'
    ? undefined
    : userTickLabelProps;

  const font: FontStyle = useMemo(() => ({
    fontSize: resolvedTickLabelProps?.fontSize as number ?? chartTheme.axis.tickLabelFontSize,
    fontFamily: resolvedTickLabelProps?.fontFamily as string ?? chartTheme.axis.tickLabelFontFamily,
  }), [resolvedTickLabelProps?.fontSize, resolvedTickLabelProps?.fontFamily, chartTheme]);

  const effectiveNumTicks = numTicks ?? Math.max(2, Math.floor(innerWidth / 80));
  const maxLabelWidthPx = computeMaxLabelWidth(innerWidth, effectiveNumTicks);

  const tickComponent = useMemo(() => {
    return (props: TickRendererProps) => {
      const formattedValue = props.formattedValue ?? '';
      return (
        <SmartTickLabel
          formattedValue={formattedValue}
          x={props.x}
          y={props.y}
          maxWidth={maxLabelLength
            ? maxLabelLength * font.fontSize * 0.6
            : maxLabelWidthPx
          }
          font={font}
          fill={resolvedTickLabelProps?.fill as string ?? chartTheme.axis.tickLabelColor}
          textAnchor="middle"
          dy={resolvedTickLabelProps?.dy as string ?? '0.75em'}
          onShowTooltip={onLabelTooltip
            ? (text, x, y) => onLabelTooltip({ text, x, y })
            : undefined
          }
          onHideTooltip={onLabelTooltip
            ? () => onLabelTooltip(null)
            : undefined
          }
        />
      );
    };
  }, [maxLabelWidthPx, maxLabelLength, font, resolvedTickLabelProps, onLabelTooltip]);

  return (
    <>
      <AxisBottom
        numTicks={effectiveNumTicks}
        tickLabelProps={userTickLabelProps}
        tickComponent={tickComponent}
        {...axisProps}
      />
      {title && innerHeight != null && (
        <AxisTitle
          title={title}
          axis="bottom"
          innerWidth={innerWidth}
          innerHeight={innerHeight}
          titleProps={titleProps}
        />
      )}
    </>
  );
}
