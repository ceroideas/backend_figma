import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip, AnimatedElement, CartesianFrame, InteractiveLegend } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { resolveData } from './TornadoChart.data';
import type { TornadoDatum } from './TornadoChart.data';
import { createTornadoStyles } from './TornadoChart.styles';
import { createTornadoChartMotion, barLeftVariants as __barLeftVariants_default, barRightVariants as __barRightVariants_default } from './TornadoChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

function formatK(v: number): string {
  const sign = v > 0 ? '+' : '';
  return `${sign}$${(v / 1000).toFixed(1)}K`;
}

const SERIES_KEYS = ['Negative Impact', 'Positive Impact'];

export function TornadoChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createTornadoStyles,
    createMotion: createTornadoChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const barLeftVariants = (motionResult?.barLeftVariants ?? __barLeftVariants_default) as typeof __barLeftVariants_default;
  const barRightVariants = (motionResult?.barRightVariants ?? __barRightVariants_default) as typeof __barRightVariants_default;

  const { sortedData: __data, yDomain, xDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, bar, centerLine, label } = mergedStyles;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ variable: string; low: number; high: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();
  const { hiddenSeries, toggleSeries, isVisible } = useSeriesToggle(SERIES_KEYS);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'top' });

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const yScale = scaleBand({
    domain: yDomain,
    range: [0, innerHeight],
    padding: 0.25,
  });

  const xScale = scaleLinear({
    domain: xDomain,
    range: [0, innerWidth],
    nice: true,
  });

  const centerX = xScale(0);
  const barHeight = yScale.bandwidth();

  const showNeg = isVisible('Negative Impact');
  const showPos = isVisible('Positive Impact');

  const legendItems = [
    { key: 'Negative Impact', label: 'Negative Impact', color: bar.negativeColor },
    { key: 'Positive Impact', label: 'Positive Impact', color: bar.positiveColor },
  ];

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <InteractiveLegend
        items={legendItems}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="square"
        position="top"
      />
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }} onTouchStart={markTouch}>
        <CartesianFrame
          width={chartWidth} height={chartHeight} margin={margin}
          xScale={xScale} yScale={yScale}
          axis={axis} grid={grid}
          useSmartAxis
          showGridColumns
          numTicksX={6}
          tickFormatX={((v: unknown) => `${Number(v) >= 0 ? '+' : ''}$${(Number(v) / 1000).toFixed(1)}K`) as (v: unknown) => string}
          tickFormatY={() => ''}
          onLabelTooltip={onLabelTooltip}
        >
            {/* Center baseline (zero line) */}
            <line
              x1={centerX}
              y1={0}
              x2={centerX}
              y2={innerHeight}
              stroke={centerLine.stroke}
              strokeWidth={centerLine.strokeWidth}
              strokeDasharray={centerLine.strokeDasharray}
            />

            {/* Bars */}
            {__data.map((d, i) => {
              const y = yScale(d.variable) ?? 0;
              const negX = xScale(d.lowImpact);
              const negWidth = centerX - negX;
              const posX = centerX;
              const posWidth = xScale(d.highImpact) - centerX;
              const isHovered = hoveredIndex === i;

              return (
                <g key={`tornado-${uid}-${i}`}>
                  {/* Variable label on left */}
                  <text
                    x={-8}
                    y={y + barHeight / 2}
                    textAnchor="end"
                    dominantBaseline="central"
                    fill={label.color}
                    fontSize={label.fontSize}
                    fontFamily={label.fontFamily}
                  >
                    {d.variable}
                  </text>

                  {/* Negative (left) bar */}
                  {showNeg && (
                    <AnimatedElement
                      animate={animate}
                      element="rect"
                      x={negX}
                      y={y}
                      width={negWidth}
                      height={barHeight}
                      rx={bar.barRadius}
                      fill={bar.negativeColor}
                      opacity={isHovered ? bar.hoverOpacity : bar.barOpacity}
                      variants={barLeftVariants}
                      custom={i}
                      onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                        handleMouseMove(e, i, { variable: d.variable, low: d.lowImpact, high: d.highImpact })
                      }
                      onMouseLeave={handleMouseLeave}
                      style={{ cursor: 'pointer' }}
                    />
                  )}

                  {/* Positive (right) bar */}
                  {showPos && (
                    <AnimatedElement
                      animate={animate}
                      element="rect"
                      x={posX}
                      y={y}
                      width={posWidth}
                      height={barHeight}
                      rx={bar.barRadius}
                      fill={bar.positiveColor}
                      opacity={isHovered ? bar.hoverOpacity : bar.barOpacity}
                      variants={barRightVariants}
                      custom={i}
                      onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                        handleMouseMove(e, i, { variable: d.variable, low: d.lowImpact, high: d.highImpact })
                      }
                      onMouseLeave={handleMouseLeave}
                      style={{ cursor: 'pointer' }}
                    />
                  )}

                  {/* Value labels at bar ends */}
                  {showNeg && (
                    <text
                      x={negX - 4}
                      y={y + barHeight / 2}
                      textAnchor="end"
                      dominantBaseline="central"
                      fill={label.color}
                      fontSize={10}
                      fontFamily={label.fontFamily}
                      pointerEvents="none"
                    >
                      {formatK(d.lowImpact)}
                    </text>
                  )}
                  {showPos && (
                    <text
                      x={xScale(d.highImpact) + 4}
                      y={y + barHeight / 2}
                      textAnchor="start"
                      dominantBaseline="central"
                      fill={label.color}
                      fontSize={10}
                      fontFamily={label.fontFamily}
                      pointerEvents="none"
                    >
                      {formatK(d.highImpact)}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Annotations */}
            {annotations && annotations.length > 0 && (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'cartesian',
                innerWidth,
                innerHeight,
                resolveX: (v) => {
                  if (typeof v === 'number') return xScale(v) ?? null;
                  return null;
                },
                resolveY: (v) => {
                  if (typeof v === 'string') {
                    const bandY = yScale(v);
                    return bandY != null ? bandY + barHeight / 2 : null;
                  }
                  return null;
                },
              };
              return (
                <AnnotationLayer
                  annotations={annotations}
                  resolver={resolver}
                  animate={animate}
                  editorActive={editorActive}
                  selectedId={selectedAnnotationId}
                  onSelect={onAnnotationSelect}
                />
              );
            })()}

        </CartesianFrame>
        <AxisLabelTooltip tooltip={axisTooltip} />
        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.variable}</div>
              <div>Low: {formatK(data.low)}</div>
              <div>High: {formatK(data.high)}</div>
              <div>Range: {formatK(data.high - data.low)}</div>
            </>
          )}
        </ChartTooltip>
      </div>
    </div>
  );
}
