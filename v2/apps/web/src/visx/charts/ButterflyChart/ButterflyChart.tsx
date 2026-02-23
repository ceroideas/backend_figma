import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { SmartAxisBottom, useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getAgeGroup, getMale, getFemale, resolveData } from './ButterflyChart.data';
import type { ButterflyDatum } from './ButterflyChart.data';
import { createButterflyStyles } from './ButterflyChart.styles';
import { createButterflyChartMotion, leftBarVariants as __leftBarVariants_default, rightBarVariants as __rightBarVariants_default } from './ButterflyChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

function formatCount(v: number): string {
  if (v >= 1000) return `${(v / 1000).toFixed(1)}K`;
  return String(v);
}

const SERIES_KEYS = ['Male', 'Female'] as const;

export function ButterflyChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createButterflyStyles,
    createMotion: createButterflyChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const leftBarVariants = (motionResult?.leftBarVariants ?? __leftBarVariants_default) as typeof __leftBarVariants_default;
  const rightBarVariants = (motionResult?.rightBarVariants ?? __rightBarVariants_default) as typeof __rightBarVariants_default;
  const { butterflyData: __data, yDomain, xDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, bar, centerLabel } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ ageGroup: string; label: string; value: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();
  const { hiddenSeries, toggleSeries, isVisible } = useSeriesToggle(SERIES_KEYS as unknown as string[]);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'top' });

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const centerGap = 60;
  const sideWidth = (innerWidth - centerGap) / 2;

  const yScale = scaleBand({
    domain: yDomain,
    range: [0, innerHeight],
    padding: 0.2,
  });

  const xScaleLeft = scaleLinear({
    domain: xDomain,
    range: [sideWidth, 0],
    nice: true,
  });

  const xScaleRight = scaleLinear({
    domain: xDomain,
    range: [0, sideWidth],
    nice: true,
  });

  const bandHeight = yScale.bandwidth();
  const maleVisible = isVisible('Male');
  const femaleVisible = isVisible('Female');

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <InteractiveLegend
        items={[
          { key: 'Male', label: 'Male', color: bar.male },
          { key: 'Female', label: 'Female', color: bar.female },
        ]}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="square"
        position="top"
      />
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }} onTouchStart={markTouch}>
        <CartesianFrame
          width={chartWidth}
          height={chartHeight}
          margin={margin}
          xScale={xScaleLeft}
          yScale={yScale}
          axis={axis}
          grid={grid}
          useSmartAxis
          numTicksX={4}
          tickFormatX={((v: unknown) => formatCount(v as number)) as (v: unknown) => string}
          onLabelTooltip={onLabelTooltip}
        >
            {/* Center axis line */}
            <line
              x1={sideWidth + centerGap / 2}
              y1={0}
              x2={sideWidth + centerGap / 2}
              y2={innerHeight}
              stroke={axis.baselineStroke}
              strokeWidth={axis.baselineWidth}
            />

            {__data.map((d, i) => {
              const yPos = yScale(getAgeGroup(d)) ?? 0;
              const maleWidth = sideWidth - (xScaleLeft(getMale(d)) ?? 0);
              const femaleWidth = xScaleRight(getFemale(d)) ?? 0;

              return (
                <g key={`row-${uid}-${i}`}>
                  {/* Male bar (left side, grows leftward from center) */}
                  {maleVisible && (
                    <AnimatedElement
                      animate={animate}
                      element="rect"
                      x={sideWidth - maleWidth}
                      y={yPos}
                      width={maleWidth}
                      height={bandHeight}
                      rx={bar.borderRadius}
                      fill={bar.male}
                      opacity={hoveredIndex === i ? 1 : 0.85}
                      variants={leftBarVariants}
                      custom={i}
                      onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                        handleMouseMove(e, i, { ageGroup: getAgeGroup(d), label: 'Male', value: getMale(d) })
                      }
                      onMouseLeave={handleMouseLeave}
                      style={{ cursor: 'pointer' }}
                    />
                  )}

                  {/* Female bar (right side, grows rightward from center) */}
                  {femaleVisible && (
                    <AnimatedElement
                      animate={animate}
                      element="rect"
                      x={sideWidth + centerGap}
                      y={yPos}
                      width={femaleWidth}
                      height={bandHeight}
                      rx={bar.borderRadius}
                      fill={bar.female}
                      opacity={hoveredIndex === i ? 1 : 0.85}
                      variants={rightBarVariants}
                      custom={i}
                      onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                        handleMouseMove(e, i, { ageGroup: getAgeGroup(d), label: 'Female', value: getFemale(d) })
                      }
                      onMouseLeave={handleMouseLeave}
                      style={{ cursor: 'pointer' }}
                    />
                  )}

                  {/* Center age group label */}
                  <text
                    x={sideWidth + centerGap / 2}
                    y={yPos + bandHeight / 2}
                    textAnchor="middle"
                    dy="0.35em"
                    fontSize={centerLabel.fontSize}
                    fontFamily={centerLabel.fontFamily}
                    fill={centerLabel.fill}
                    fontWeight={500}
                  >
                    {getAgeGroup(d)}
                  </text>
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
                  if (typeof v === 'number') {
                    // Map value to left side position by default
                    return xScaleLeft(v) ?? null;
                  }
                  return null;
                },
                resolveY: (v) => {
                  if (typeof v === 'string') {
                    const pos = yScale(v);
                    return pos != null ? pos + bandHeight / 2 : null;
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

            {/* Bottom axis - right side (female) */}
            <Group left={sideWidth + centerGap}>
              <SmartAxisBottom
                top={innerHeight}
                scale={xScaleRight}
                innerWidth={sideWidth}
                innerHeight={innerHeight}
                numTicks={4}
                stroke="transparent"
                tickStroke="transparent"
                tickLength={0}
                hideAxisLine
                hideTicks
                tickFormat={(v) => formatCount(v as number)}
                tickLabelProps={{
                  fill: bar.female,
                  fontSize: axis.tickLabelFontSize,
                  fontFamily: axis.tickLabelFontFamily,
                  textAnchor: 'middle' as const,
                  dy: '0.75em',
                }}
                onLabelTooltip={onLabelTooltip}
              />
            </Group>
        </CartesianFrame>
        <AxisLabelTooltip tooltip={axisTooltip} />
        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.ageGroup}</div>
              <div>{data.label}: {formatCount(data.value)}</div>
            </>
          )}
        </ChartTooltip>
      </div>
    </div>
  );
}
