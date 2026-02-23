import React, { useMemo } from 'react';
import { AxisRight } from '@visx/axis';
import type { AxisScale, SharedAxisProps, TickRendererProps } from '@visx/axis/lib/types';
import { SmartTickLabel } from './SmartTickLabel';
import { AxisTitle } from './AxisTitle';
import { computeMaxLeftLabelWidth } from './axisLabelUtils';
import type { FontStyle } from './axisLabelUtils';
import { useTheme } from '../../theme/ThemeContext';

export interface SmartAxisRightProps<Scale extends AxisScale> extends SharedAxisProps<Scale> {
  /** Right margin — required for truncation width calculation */
  marginRight: number;
  /** Inner width of chart — used for title positioning */
  innerWidth?: number;
  /** Inner height of chart — used for title positioning */
  innerHeight?: number;
  /** Optional axis title */
  title?: string;
  /** Style overrides for the title */
  titleProps?: {
    fill?: string;
    fontSize?: number;
    fontFamily?: string;
    fontWeight?: number | string;
  };
  /** Explicit max character length */
  maxLabelLength?: number;
  /** Callback to show tooltip for truncated labels */
  onLabelTooltip?: (state: { text: string; x: number; y: number } | null) => void;
}

export function SmartAxisRight<Scale extends AxisScale>({
  marginRight,
  innerWidth,
  innerHeight,
  title,
  titleProps,
  maxLabelLength,
  onLabelTooltip,
  tickLabelProps: userTickLabelProps,
  ...axisProps
}: SmartAxisRightProps<Scale>) {
  const { chartTheme } = useTheme();
  const resolvedTickLabelProps = typeof userTickLabelProps === 'function'
    ? undefined
    : userTickLabelProps;

  const font: FontStyle = useMemo(() => ({
    fontSize: resolvedTickLabelProps?.fontSize as number ?? chartTheme.axis.tickLabelFontSize,
    fontFamily: resolvedTickLabelProps?.fontFamily as string ?? chartTheme.axis.tickLabelFontFamily,
  }), [resolvedTickLabelProps?.fontSize, resolvedTickLabelProps?.fontFamily, chartTheme]);

  const maxLabelWidthPx = computeMaxLeftLabelWidth(marginRight);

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
          textAnchor="start"
          dx={resolvedTickLabelProps?.dx as string ?? '0.5em'}
          dy={resolvedTickLabelProps?.dy as string ?? '0.25em'}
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
      <AxisRight
        tickLabelProps={userTickLabelProps}
        tickComponent={tickComponent}
        {...axisProps}
      />
      {title && innerWidth != null && innerHeight != null && (
        <AxisTitle
          title={title}
          axis="right"
          innerWidth={innerWidth}
          innerHeight={innerHeight}
          marginRight={marginRight}
          titleProps={titleProps}
        />
      )}
    </>
  );
}
