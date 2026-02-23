import React from 'react';
import { scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { resolveData, getValue } from './BarcodeChart.data';
import type { BarcodeDatum } from './BarcodeChart.data';
import { createBarcodeStyles } from './BarcodeChart.styles';
import { createBarcodeChartMotion, lineVariants as __lineVariants_default, axisVariants as __axisVariants_default } from './BarcodeChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function BarcodeChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createBarcodeStyles,
    createMotion: createBarcodeChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const lineVariants = (motionResult?.lineVariants ?? __lineVariants_default) as typeof __lineVariants_default;
  const axisVariants = (motionResult?.axisVariants ?? __axisVariants_default) as typeof __axisVariants_default;

  const { barcodeData: __data, minValue, maxValue, normalisedDensity } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ value: number; density: number }>();

  const { margin, axis, grid, lineColor, lineWidth, minOpacity, maxOpacity, axisLabel, baseline } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear<number>({
    domain: [minValue, maxValue],
    range: [0, innerWidth],
  });

  const yScale = scaleLinear<number>({
    domain: [0, innerHeight],
    range: [innerHeight, 0],
  });

  /** Tick values for the x-axis (hours). */
  const ticks = [0, 4, 8, 12, 16, 20, 24].filter((t) => t >= minValue && t <= maxValue);

  return (
    <div style={{ position: 'relative' }}>
      <CartesianFrame
        width={width} height={height} margin={margin}
        xScale={xScale} yScale={yScale}
        axis={axis} grid={grid}
        useSmartAxis
        tickFormatX={() => ''}
        tickFormatY={() => ''}
        baseline={false}
      >
          {/* Lines */}
          {__data.map((d, i) => {
            const x = xScale(getValue(d));
            const density = normalisedDensity[i] ?? 0;
            const opacity = minOpacity + density * (maxOpacity - minOpacity);

            return (
              <AnimatedElement
                key={`line-${uid}-${i}`}
                animate={animate}
                element="line"
                x1={x}
                x2={x}
                y1={0}
                y2={innerHeight}
                stroke={lineColor}
                strokeWidth={lineWidth}
                opacity={opacity}
                variants={lineVariants}
                custom={i}
                style={{ transformOrigin: `${x}px ${innerHeight / 2}px`, cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGLineElement>) =>
                  handleMouseMove(e, i, { value: getValue(d), density: Math.round(density * 100) / 100 })
                }
                onMouseLeave={handleMouseLeave}
              />
            );
          })}

          {/* Baseline */}
          <line
            x1={0}
            x2={innerWidth}
            y1={innerHeight}
            y2={innerHeight}
            stroke={baseline.stroke}
            strokeWidth={baseline.strokeWidth}
          />

          {/* X-axis tick labels */}
          {ticks.map((tick) => {
            const x = xScale(tick);

            return (
              <AnimatedElement
                key={`tick-${uid}-${tick}`}
                animate={animate}
                element="text"
                x={x}
                y={innerHeight + 18}
                textAnchor="middle"
                fill={axisLabel.fill}
                fontSize={axisLabel.fontSize}
                fontFamily={axisLabel.fontFamily}
                fontWeight={axisLabel.fontWeight}
                variants={axisVariants}
              >
                {`${tick}:00`}
              </AnimatedElement>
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
                const num = parseFloat(String(v));
                return isNaN(num) ? null : xScale(num) ?? null;
              },
              resolveY: (v) => {
                if (typeof v === 'number') {
                  return (v / innerHeight) * innerHeight;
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
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.value.toFixed(1)}h</div>
            <div>Density: {data.density}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
