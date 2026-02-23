import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { InteractiveLegend } from '@core/components';
import { getCategory, getValue2023, getValue2024, getChange, resolveData } from './DotPlot.data';
import { createDotPlotStyles } from './DotPlot.styles';
import { createDotPlotMotion, lineVariants as __lineVariants_default, dotVariants as __dotVariants_default } from './DotPlot.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface TooltipData {
  category: string;
  value2023: number;
  value2024: number;
  change: number;
}

const SERIES_KEYS = ['2023', '2024'] as const;

export function DotPlot({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createDotPlotStyles,
    createMotion: createDotPlotMotion,
    styleOverrides,
    motionOverrides,
  });
  const lineVariants = (motionResult?.lineVariants ?? __lineVariants_default) as typeof __lineVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const { dotPlotData: __data, yDomain, xDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, dotPlot } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();
  const { hiddenSeries, toggleSeries, isVisible } = useSeriesToggle(SERIES_KEYS);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const seriesColors: Record<string, string> = {
    '2023': dotPlot.dot2023Color,
    '2024': dotPlot.dot2024Color,
  };

  const xScale = scaleLinear({
    domain: xDomain,
    range: [0, innerWidth],
    nice: true,
  });

  const yScale = scaleBand({
    domain: yDomain,
    range: [0, innerHeight],
    padding: 0.3,
  });

  const bandHeight = yScale.bandwidth();

  const show2023 = isVisible('2023');
  const show2024 = isVisible('2024');

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }} onTouchStart={markTouch}>
        <CartesianFrame
          width={chartWidth} height={chartHeight} margin={margin}
          xScale={xScale} yScale={yScale}
          axis={axis} grid={grid}
          useSmartAxis
          showGridColumns
          numTicksX={5}
          onLabelTooltip={onLabelTooltip}
        >
            {/* Row guide lines */}
            {__data.map((d, i) => {
              const y = (yScale(getCategory(d)) ?? 0) + bandHeight / 2;
              return (
                <line
                  key={`guide-${uid}-${i}`}
                  x1={0}
                  y1={y}
                  x2={innerWidth}
                  y2={y}
                  stroke={dotPlot.rowGuideColor}
                  strokeWidth={1}
                />
              );
            })}
            {/* Data rows */}
            {__data.map((d, i) => {
              const category = getCategory(d);
              const v2023 = getValue2023(d);
              const v2024 = getValue2024(d);
              const change = getChange(d);
              const y = (yScale(category) ?? 0) + bandHeight / 2;
              const x1 = xScale(v2023);
              const x2 = xScale(v2024);
              const isHovered = hoveredIndex === i;
              const tooltipPayload: TooltipData = {
                category,
                value2023: v2023,
                value2024: v2024,
                change,
              };

              return (
                <g key={`dotplot-${uid}-${i}`}>
                  {/* Connecting line between two dots */}
                  {show2023 && show2024 && (
                    <AnimatedElement
                      animate={animate}
                      element="line"
                      x1={x1}
                      y1={y}
                      x2={x2}
                      y2={y}
                      stroke={dotPlot.lineColor}
                      strokeWidth={dotPlot.lineWidth}
                      variants={lineVariants}
                      custom={i}
                      style={{ cursor: 'pointer' }}
                      onMouseMove={(e: React.MouseEvent<SVGLineElement>) =>
                        handleMouseMove(e, i, tooltipPayload)
                      }
                      onMouseLeave={handleMouseLeave}
                    />
                  )}
                  {/* 2023 dot */}
                  {show2023 && (
                    <AnimatedElement
                      animate={animate}
                      element="circle"
                      cx={x1}
                      cy={y}
                      r={dotPlot.dotRadius}
                      fill={dotPlot.dot2023Color}
                      opacity={isHovered ? 1 : 0.9}
                      variants={dotVariants}
                      custom={i}
                      style={{ cursor: 'pointer' }}
                      onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                        handleMouseMove(e, i, tooltipPayload)
                      }
                      onMouseLeave={handleMouseLeave}
                    />
                  )}
                  {/* 2024 dot */}
                  {show2024 && (
                    <AnimatedElement
                      animate={animate}
                      element="circle"
                      cx={x2}
                      cy={y}
                      r={dotPlot.dotRadius}
                      fill={dotPlot.dot2024Color}
                      opacity={isHovered ? 1 : 0.9}
                      variants={dotVariants}
                      custom={i}
                      style={{ cursor: 'pointer' }}
                      onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                        handleMouseMove(e, i, tooltipPayload)
                      }
                      onMouseLeave={handleMouseLeave}
                    />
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
                resolveX: (v) => xScale(Number(v)) ?? null,
                resolveY: (v) => {
                  if (typeof v === 'string') {
                    const bandY = yScale(v);
                    return bandY != null ? bandY + bandHeight / 2 : null;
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
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.category}</div>
              <div>
                <span style={{ color: dotPlot.dot2023Color }}>2023:</span>{' '}
                {data.value2023}
              </div>
              <div>
                <span style={{ color: dotPlot.dot2024Color }}>2024:</span>{' '}
                {data.value2024}
              </div>
              <div
                style={{
                  color: data.change >= 0 ? tokens.colors.positive : tokens.colors.negative,
                  fontWeight: 500,
                }}
              >
                Change: {data.change >= 0 ? '+' : ''}
                {data.change}
              </div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={SERIES_KEYS.map(k => ({ key: k, label: k, color: seriesColors[k] }))}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="circle"
        position="right"
      />
    </div>
  );
}
