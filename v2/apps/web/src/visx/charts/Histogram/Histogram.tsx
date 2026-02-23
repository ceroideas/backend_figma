import React from 'react';
import { scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getBinX0, getBinX1, getBinCount, resolveData } from './Histogram.data';
import type { HistogramBin } from './Histogram.data';
import { createHistogramStyles } from './Histogram.styles';
import { createHistogramMotion, barVariants as __barVariants_default } from './Histogram.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function Histogram({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides,
  motionOverrides,
  externalData,
}: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createHistogramStyles,
    createMotion: createHistogramMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const { bins: __data, maxCount, yDomain, valueRange, mean, median, totalCount } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, bar: barStyle, meanLine, medianLine } = mergedStyles;
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ bin: HistogramBin; percentage: string }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({
    domain: valueRange,
    range: [0, innerWidth],
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  // Positions for mean / median lines
  const meanX = xScale(mean);
  const medianX = xScale(median);

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width}
        height={height}
        margin={margin}
        xScale={xScale}
        yScale={yScale}
        axis={axis}
        grid={grid}
        useSmartAxis
        numTicksX={8}
        tickFormatX={((v: unknown) => `${Math.round(v as number)} ms`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
          {/* Histogram bars -- adjacent, no gaps */}
          {__data.map((bin, i) => {
            const x = xScale(getBinX0(bin));
            const binWidthPx = xScale(getBinX1(bin)) - xScale(getBinX0(bin));
            const barHeight = innerHeight - (yScale(getBinCount(bin)) ?? 0);
            const y = innerHeight - barHeight;
            const isHovered = hoveredKey === i;
            const percentage = ((getBinCount(bin) / totalCount) * 100).toFixed(1);

            return (
              <g key={`hist-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={x}
                  y={y}
                  width={binWidthPx}
                  height={barHeight}
                  rx={barStyle.borderRadius}
                  fill={barStyle.fill}
                  fillOpacity={isHovered ? 1 : barStyle.fillOpacity}
                  stroke={barStyle.stroke}
                  strokeOpacity={barStyle.strokeOpacity}
                  strokeWidth={barStyle.strokeWidth}
                  variants={barVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, { bin, percentage: `${percentage}%` })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
              </g>
            );
          })}

          {/* Mean line */}
          <line
            x1={meanX}
            y1={0}
            x2={meanX}
            y2={innerHeight}
            stroke={meanLine.stroke}
            strokeWidth={meanLine.strokeWidth}
            strokeDasharray={meanLine.strokeDasharray}
            pointerEvents="none"
          />
          <text
            x={meanX + 4}
            y={8}
            fill={meanLine.stroke}
            fontSize={10}
            fontFamily={tokens.fonts.ui}
            fontWeight={600}
            pointerEvents="none"
          >
            Mean: {Math.round(mean)} ms
          </text>

          {/* Median line */}
          <line
            x1={medianX}
            y1={0}
            x2={medianX}
            y2={innerHeight}
            stroke={medianLine.stroke}
            strokeWidth={medianLine.strokeWidth}
            strokeDasharray={medianLine.strokeDasharray}
            pointerEvents="none"
          />
          <text
            x={medianX + 4}
            y={22}
            fill={medianLine.stroke}
            fontSize={10}
            fontFamily={tokens.fonts.ui}
            fontWeight={600}
            pointerEvents="none"
          >
            Median: {Math.round(median)} ms
          </text>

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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              {Math.round(data.bin.x0)}&ndash;{Math.round(data.bin.x1)} ms
            </div>
            <div>Count: {data.bin.count}</div>
            <div>{data.percentage} of total</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
