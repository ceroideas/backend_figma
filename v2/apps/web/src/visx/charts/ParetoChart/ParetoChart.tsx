import React from 'react';
import { LinePath } from '@visx/shape';
import { scaleBand, scaleLinear } from '@visx/scale';
import { curveMonotoneX } from '@visx/curve';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, CartesianFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getCategory, getCount, getCumulative, cumulativeDomain, resolveData } from './ParetoChart.data';
import type { ParetoDatum } from './ParetoChart.data';
import { createParetoStyles } from './ParetoChart.styles';
import { createParetoChartMotion, barVariants as __barVariants_default, lineVariants as __lineVariants_default, lineTransition as __lineTransition_default, dotVariants as __dotVariants_default } from './ParetoChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function ParetoChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createParetoStyles,
    createMotion: createParetoChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const lineVariants = (motionResult?.lineVariants ?? __lineVariants_default) as typeof __lineVariants_default;
  const lineTransition = (motionResult?.lineTransition ?? __lineTransition_default) as typeof __lineTransition_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;

  const { paretoData: __data, xDomain, countDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, bar, line, dot, threshold } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ category: string; count: number; cumulative: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand({
    domain: xDomain,
    range: [0, innerWidth],
    padding: 0.2,
  });

  const countScale = scaleLinear({
    domain: countDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const cumulativeScale = scaleLinear({
    domain: cumulativeDomain,
    range: [innerHeight, 0],
  });

  const barWidth = xScale.bandwidth();

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width}
        height={height}
        margin={margin}
        xScale={xScale}
        yScale={countScale}
        axis={axis}
        grid={grid}
        useSmartAxis
        showRightAxis
        yScaleRight={cumulativeScale}
        tickFormatYRight={((v: unknown) => `${v as number}%`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
          {/* 80% threshold line */}
          <line
            x1={0}
            y1={cumulativeScale(80)}
            x2={innerWidth}
            y2={cumulativeScale(80)}
            stroke={threshold.stroke}
            strokeDasharray={threshold.strokeDasharray}
            strokeWidth={1}
          />
          <text
            x={innerWidth + 4}
            y={cumulativeScale(80)}
            dy="0.35em"
            fontSize={9}
            fontFamily={axis.tickLabelFontFamily}
            fill={threshold.stroke}
          >
            80%
          </text>

          {/* Bars */}
          {__data.map((d, i) => {
            const x = xScale(getCategory(d)) ?? 0;
            const barHeight = innerHeight - (countScale(getCount(d)) ?? 0);
            const y = innerHeight - barHeight;
            const isHovered = hoveredIndex === i;

            return (
              <AnimatedElement
                key={`bar-${uid}-${i}`}
                animate={animate}
                element="rect"
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={bar.borderRadius}
                fill={isHovered ? bar.hoverFill : bar.fill}
                opacity={isHovered ? 1 : 0.9}
                variants={barVariants}
                custom={i}
                onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                  handleMouseMove(e, i, { category: getCategory(d), count: getCount(d), cumulative: getCumulative(d) })
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: 'pointer' }}
              />
            );
          })}

          {/* Cumulative percentage line */}
          <LinePath
            data={__data}
            x={(d) => (xScale(getCategory(d)) ?? 0) + barWidth / 2}
            y={(d) => cumulativeScale(getCumulative(d)) ?? 0}
            curve={curveMonotoneX}
          >
            {({ path }) => {
              const d = path(__data) || '';
              return (
                <AnimatedElement
                  animate={animate}
                  element="path"
                  d={d}
                  fill="none"
                  stroke={line.stroke}
                  strokeWidth={line.strokeWidth}
                  variants={lineVariants}
                  transition={lineTransition}
                />
              );
            }}
          </LinePath>

          {/* Dots on cumulative line */}
          {__data.map((d, i) => {
            const cx = (xScale(getCategory(d)) ?? 0) + barWidth / 2;
            const cy = cumulativeScale(getCumulative(d)) ?? 0;
            return (
              <AnimatedElement
                key={`dot-${uid}-${i}`}
                animate={animate}
                element="circle"
                cx={cx}
                cy={cy}
                r={dot.radius}
                fill={dot.fill}
                variants={dotVariants}
                custom={i}
              />
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                if (typeof v === 'string') {
                  const bandX = xScale(v);
                  return bandX != null ? bandX + barWidth / 2 : null;
                }
                return null;
              },
              resolveY: (v) => countScale(v) ?? null,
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
            <div>Count: {data.count}</div>
            <div>Cumulative: {data.cumulative.toFixed(1)}%</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
