import React from 'react';
import { Text } from '@visx/text';
import { chartTheme } from '@core/theme/chartTheme';

export interface AxisTitleProps {
  /** Title text */
  title: string;
  /** Which axis this title belongs to */
  axis: 'bottom' | 'left' | 'right';
  /** Inner width of the chart area */
  innerWidth: number;
  /** Inner height of the chart area */
  innerHeight: number;
  /** Left margin — used for left axis title positioning */
  marginLeft?: number;
  /** Right margin — used for right axis title positioning */
  marginRight?: number;
  /** Style overrides */
  titleProps?: {
    fill?: string;
    fontSize?: number;
    fontFamily?: string;
    fontWeight?: number | string;
  };
}

export function AxisTitle({
  title,
  axis: axisType,
  innerWidth,
  innerHeight,
  marginLeft = 48,
  marginRight = 20,
  titleProps,
}: AxisTitleProps) {
  const {
    fill = chartTheme.axis.labelColor,
    fontSize = 12,
    fontFamily = chartTheme.axis.labelFontFamily,
    fontWeight = 600,
  } = titleProps ?? {};

  if (axisType === 'bottom') {
    return (
      <Text
        x={innerWidth / 2}
        y={innerHeight + 50}
        textAnchor="middle"
        fill={fill}
        fontSize={fontSize}
        fontFamily={fontFamily}
        fontWeight={fontWeight}
      >
        {title}
      </Text>
    );
  }

  if (axisType === 'left') {
    return (
      <Text
        x={-marginLeft + 4}
        y={innerHeight / 2}
        textAnchor="middle"
        angle={-90}
        fill={fill}
        fontSize={fontSize}
        fontFamily={fontFamily}
        fontWeight={fontWeight}
      >
        {title}
      </Text>
    );
  }

  // right
  return (
    <Text
      x={innerWidth + marginRight - 4}
      y={innerHeight / 2}
      textAnchor="middle"
      angle={90}
      fill={fill}
      fontSize={fontSize}
      fontFamily={fontFamily}
      fontWeight={fontWeight}
    >
      {title}
    </Text>
  );
}
