import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { CartesianFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData } from './RevenueBridgeChart.data';
import { createRevenueBridgeStyles } from './RevenueBridgeChart.styles';
import { createRevenueBridgeChartMotion, barVariants as __barVariants_default, connectorVariants as __connectorVariants_default } from './RevenueBridgeChart.motion';
import type { ChartProps, ExportRow } from '@core/types';

function formatValue(value: number, isTotal?: boolean): string {
  const abs = Math.abs(value);
  const formatted = `$${abs}M`;
  if (isTotal) return formatted;
  return value >= 0 ? `+${formatted}` : `-${formatted}`;
}

function formatPct(pct: number): string {
  if (pct === 0) return '';
  const prefix = pct > 0 ? '+' : '';
  return `(${prefix}${pct.toFixed(1)}%)`;
}

export function RevenueBridgeChart({ width, height, animate = true, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles: styles, motionResult, uid } = useChartSetup({
    createStyles: createRevenueBridgeStyles,
    createMotion: createRevenueBridgeChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const connectorVariants = (motionResult?.connectorVariants ?? __connectorVariants_default) as typeof __connectorVariants_default;
  const { processedData, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, bar, connector, label } = styles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand({
    domain: xDomain,
    range: [0, innerWidth],
    padding: 0.2,
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const barWidth = xScale.bandwidth();

  function getBarColor(d: { value: number; isTotal?: boolean }): string {
    if (d.isTotal) return bar.totalColor;
    return d.value >= 0 ? bar.positiveColor : bar.negativeColor;
  }

  return (
    <CartesianFrame
      width={width}
      height={height}
      margin={margin}
      xScale={xScale}
      yScale={yScale}
      axis={axis}
      grid={grid}
      useSmartAxis
      tickFormatY={((v: unknown) => `$${Number(v)}M`) as (v: unknown) => string}
    >
        {/* Connector lines between bars */}
        {processedData.slice(0, -1).map((d, i) => {
          const next = processedData[i + 1];
          const x1 = (xScale(d.label) ?? 0) + barWidth;
          const x2 = xScale(next.label) ?? 0;
          const y = yScale(d.end);

          return (
            <AnimatedElement
              key={`connector-${uid}-${i}`}
              animate={animate}
              element="line"
              x1={x1}
              y1={y}
              x2={x2}
              y2={y}
              stroke={connector.stroke}
              strokeWidth={connector.strokeWidth}
              strokeDasharray={connector.strokeDasharray}
              variants={connectorVariants}
              custom={i}
            />
          );
        })}

        {/* Bars */}
        {processedData.map((d, i) => {
          const x = xScale(d.label) ?? 0;
          const yTop = yScale(Math.max(d.start, d.end));
          const yBottom = yScale(Math.min(d.start, d.end));
          const barHeight = Math.max(yBottom - yTop, 1);
          const fill = getBarColor(d);
          const baseline = (!d.isTotal && d.value < 0) ? 'top' : 'bottom';

          const isNegative = !d.isTotal && d.value < 0;
          const labelY = isNegative ? yBottom + 12 : yTop - 5;

          return (
            <React.Fragment key={`bar-group-${uid}-${i}`}>
              <AnimatedElement
                animate={animate}
                element="rect"
                x={x}
                y={yTop}
                width={barWidth}
                height={barHeight}
                rx={bar.barRadius}
                fill={fill}
                opacity={bar.barOpacity}
                variants={barVariants}
                custom={[i, baseline]}
              />

              {/* Value label */}
              <text
                x={x + barWidth / 2}
                y={labelY}
                textAnchor="middle"
                fill={label.valueColor}
                fontSize={label.fontSize}
                fontFamily={label.fontFamily}
                fontWeight={500}
              >
                {formatValue(d.value, d.isTotal)}
              </text>

              {/* Percentage contribution */}
              {!d.isTotal && d.pctContribution !== 0 && (
                <text
                  x={x + barWidth / 2}
                  y={labelY + (isNegative ? 12 : -11)}
                  textAnchor="middle"
                  fill={label.pctColor}
                  fontSize={label.fontSize - 1}
                  fontFamily={label.fontFamily}
                  fontWeight={400}
                >
                  {formatPct(d.pctContribution)}
                </text>
              )}
            </React.Fragment>
          );
        })}
    </CartesianFrame>
  );
}
