import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getDepartment, getBefore, getAfter, getChange, resolveData } from './DumbbellChart.data';
import { createDumbbellStyles } from './DumbbellChart.styles';
import { createDumbbellChartMotion, dumbbellLineVariants as __dumbbellLineVariants_default, dumbbellDotVariants as __dumbbellDotVariants_default } from './DumbbellChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface TooltipData {
  department: string;
  before: number;
  after: number;
  change: number;
}

const SERIES_KEYS = ['2023', '2024'] as const;

export function DumbbellChart({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createDumbbellStyles,
    createMotion: createDumbbellChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const dumbbellLineVariants = (motionResult?.dumbbellLineVariants ?? __dumbbellLineVariants_default) as typeof __dumbbellLineVariants_default;
  const dumbbellDotVariants = (motionResult?.dumbbellDotVariants ?? __dumbbellDotVariants_default) as typeof __dumbbellDotVariants_default;
  const { dumbbellData: __data, yDomain, xDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, dumbbell } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();
  const { hiddenSeries, toggleSeries, isVisible } = useSeriesToggle(SERIES_KEYS as unknown as string[]);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const showBefore = isVisible('2023');
  const showAfter = isVisible('2024');

  const yScale = scaleBand({
    domain: yDomain,
    range: [0, innerHeight],
    padding: 0.3,
  });

  const xScale = scaleLinear({
    domain: xDomain,
    range: [0, innerWidth],
    nice: true,
  });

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
          baseline={false}
          onLabelTooltip={onLabelTooltip}
        >
            {__data.map((d, i) => {
              const yPos = (yScale(getDepartment(d)) ?? 0) + yScale.bandwidth() / 2;
              const x1 = xScale(getBefore(d));
              const x2 = xScale(getAfter(d));
              const isHovered = hoveredIndex === i;
              const tooltipData: TooltipData = {
                department: getDepartment(d),
                before: getBefore(d),
                after: getAfter(d),
                change: getChange(d),
              };

              return (
                <g key={`dumbbell-${uid}-${i}`}>
                  {/* Connecting line — visible when at least one series is shown */}
                  {(showBefore || showAfter) && (
                    <AnimatedElement
                      animate={animate}
                      element="line"
                      x1={showBefore ? x1 : x2}
                      y1={yPos}
                      x2={showAfter ? x2 : x1}
                      y2={yPos}
                      stroke={dumbbell.lineColor}
                      strokeWidth={dumbbell.lineWidth}
                      variants={dumbbellLineVariants}
                      custom={i}
                      style={{ cursor: 'pointer' }}
                      onMouseMove={(e: React.MouseEvent<SVGLineElement>) =>
                        handleMouseMove(e, i, tooltipData)
                      }
                      onMouseLeave={handleMouseLeave}
                    />
                  )}
                  {/* Before dot (2023) */}
                  {showBefore && (
                    <AnimatedElement
                      animate={animate}
                      element="circle"
                      cx={x1}
                      cy={yPos}
                      r={dumbbell.dotRadius}
                      fill={dumbbell.beforeColor}
                      opacity={isHovered ? 1 : 0.9}
                      variants={dumbbellDotVariants}
                      custom={i}
                      style={{ cursor: 'pointer' }}
                      onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                        handleMouseMove(e, i, tooltipData)
                      }
                      onMouseLeave={handleMouseLeave}
                    />
                  )}
                  {/* After dot (2024) */}
                  {showAfter && (
                    <AnimatedElement
                      animate={animate}
                      element="circle"
                      cx={x2}
                      cy={yPos}
                      r={dumbbell.dotRadius}
                      fill={dumbbell.afterColor}
                      opacity={isHovered ? 1 : 0.9}
                      variants={dumbbellDotVariants}
                      custom={i}
                      style={{ cursor: 'pointer' }}
                      onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                        handleMouseMove(e, i, tooltipData)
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
                    return bandY != null ? bandY + yScale.bandwidth() / 2 : null;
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
            {/* Y-axis baseline (left edge) */}
            <line
              x1={0}
              y1={0}
              x2={0}
              y2={innerHeight}
              stroke={axis.baselineStroke}
              strokeWidth={axis.baselineWidth}
            />
        </CartesianFrame>
        <AxisLabelTooltip tooltip={axisTooltip} />
        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.department}</div>
              {showBefore && <div>2023: {data.before}</div>}
              {showAfter && <div>2024: {data.after}</div>}
              <div style={{ color: tokens.colors.positive, fontWeight: 500 }}>
                Change: +{data.change}
              </div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={[
          { key: '2023', label: '2023', color: dumbbell.beforeColor },
          { key: '2024', label: '2024', color: dumbbell.afterColor },
        ]}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="circle"
        position="right"
      />
    </div>
  );
}
