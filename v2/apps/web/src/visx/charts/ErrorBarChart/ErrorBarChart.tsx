import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getCategory, getMean, getLower, getUpper, isSignificant, resolveData } from './ErrorBarChart.data';
import type { ErrorBarDatum } from './ErrorBarChart.data';
import { createErrorBarStyles } from './ErrorBarChart.styles';
import { createErrorBarChartMotion, barVariants as __barVariants_default, whiskerVariants as __whiskerVariants_default } from './ErrorBarChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function ErrorBarChart({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createErrorBarStyles,
    createMotion: createErrorBarChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const whiskerVariants = (motionResult?.whiskerVariants ?? __whiskerVariants_default) as typeof __whiskerVariants_default;
  const { errorBarData: __data, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, bar, whisker, zeroLine } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{
      category: string;
      mean: number;
      lower: number;
      upper: number;
      significant: boolean;
    }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand({
    domain: xDomain,
    range: [0, innerWidth],
    padding: 0.3,
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const barWidth = xScale.bandwidth();
  const zeroY = yScale(0) ?? 0;

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width} height={height} margin={margin}
        xScale={xScale} yScale={yScale}
        axis={axis} grid={grid}
        useSmartAxis
        tickFormatY={((v: unknown) => `${v}%`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
          {/* Zero reference line */}
          <line
            x1={0}
            y1={zeroY}
            x2={innerWidth}
            y2={zeroY}
            stroke={zeroLine.stroke}
            strokeWidth={zeroLine.strokeWidth}
            strokeDasharray={zeroLine.strokeDasharray}
          />

          {__data.map((d, i) => {
            const category = getCategory(d);
            const mean = getMean(d);
            const lower = getLower(d);
            const upper = getUpper(d);
            const x = xScale(category) ?? 0;
            const meanY = yScale(mean) ?? 0;
            const lowerY = yScale(lower) ?? 0;
            const upperY = yScale(upper) ?? 0;
            const isHovered = hoveredIndex === i;
            const isNegative = mean < 0;
            const fill = isNegative ? bar.negativeFill : bar.positiveFill;

            // Bar from zero to mean
            const barY = mean >= 0 ? meanY : zeroY;
            const barHeight = Math.abs(meanY - zeroY);

            const centerX = x + barWidth / 2;

            return (
              <g key={`errorbar-${uid}-${i}`}>
                {/* Bar (mean value) */}
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={x}
                  y={barY}
                  width={barWidth}
                  height={barHeight}
                  rx={bar.borderRadius}
                  fill={fill}
                  opacity={isHovered ? 0.9 : bar.opacity}
                  variants={barVariants}
                  custom={i}
                  style={{ transformOrigin: `${x + barWidth / 2}px ${zeroY}px`, cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, {
                      category: getCategory(d),
                      mean: getMean(d),
                      lower: getLower(d),
                      upper: getUpper(d),
                      significant: isSignificant(d),
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Whisker group: vertical line + caps */}
                <AnimatedElement
                  animate={animate}
                  element="g"
                  variants={whiskerVariants}
                  custom={i}
                >
                  {/* Vertical whisker line */}
                  <line
                    x1={centerX}
                    y1={upperY}
                    x2={centerX}
                    y2={lowerY}
                    stroke={whisker.stroke}
                    strokeWidth={whisker.strokeWidth}
                    pointerEvents="none"
                  />
                  {/* Upper cap */}
                  <line
                    x1={centerX - whisker.capWidth / 2}
                    y1={upperY}
                    x2={centerX + whisker.capWidth / 2}
                    y2={upperY}
                    stroke={whisker.stroke}
                    strokeWidth={whisker.strokeWidth}
                    pointerEvents="none"
                  />
                  {/* Lower cap */}
                  <line
                    x1={centerX - whisker.capWidth / 2}
                    y1={lowerY}
                    x2={centerX + whisker.capWidth / 2}
                    y2={lowerY}
                    stroke={whisker.stroke}
                    strokeWidth={whisker.strokeWidth}
                    pointerEvents="none"
                  />
                </AnimatedElement>

                {/* Invisible hit area for tooltip on whisker region */}
                <rect
                  x={x}
                  y={upperY}
                  width={barWidth}
                  height={lowerY - upperY}
                  fill="transparent"
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, {
                      category: getCategory(d),
                      mean: getMean(d),
                      lower: getLower(d),
                      upper: getUpper(d),
                      significant: isSignificant(d),
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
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
                if (typeof v === 'string') {
                  const bandX = xScale(v);
                  return bandX != null ? bandX + barWidth / 2 : null;
                }
                return null;
              },
              resolveY: (v) => yScale(v) ?? null,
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
            <div>Mean lift: {data.mean > 0 ? '+' : ''}{data.mean}%</div>
            <div>95% CI: [{data.lower}%, {data.upper}%]</div>
            <div
              style={{
                marginTop: 4,
                fontWeight: 600,
                color: data.significant ? tokens.colors.positive : tokens.colors.negative,
              }}
            >
              {data.significant ? 'Statistically significant' : 'Not significant'}
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
