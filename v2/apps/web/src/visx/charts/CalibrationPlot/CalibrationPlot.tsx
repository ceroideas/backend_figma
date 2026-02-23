import React from 'react';
import { LinePath } from '@visx/shape';
import { scaleLinear, scaleSqrt } from '@visx/scale';
import { curveMonotoneX } from '@visx/curve';
import { motion } from 'framer-motion';
import { useChartInView } from '@core/motion';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, CartesianFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { useChartLegend } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { getPredicted, getObserved, getCount, getModel, resolveData } from './CalibrationPlot.data';
import { createCalibrationPlotStyles } from './CalibrationPlot.styles';
import { createCalibrationPlotMotion, dotVariants as __dotVariants_default, clipVariants as __clipVariants_default, clipTransition as __clipTransition_default } from './CalibrationPlot.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import type { LegendItem } from '@core/components';

interface CalibrationTooltipData {
  predicted: number;
  observed: number;
  count: number;
  model: string;
  error: number;
}

export function CalibrationPlot({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createCalibrationPlotStyles,
    createMotion: createCalibrationPlotMotion,
    styleOverrides,
    motionOverrides,
  });
  const inView = useChartInView();
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const clipVariants = (motionResult?.clipVariants ?? __clipVariants_default) as typeof __clipVariants_default;
  const clipTransitionFn = (motionResult?.clipTransition ?? __clipTransition_default) as typeof __clipTransition_default;

  const { models, seriesData, maxCount } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const seriesColors = mergedStyles.seriesColors as readonly string[];
  const legendKeysWithPerfect = [...models, '__perfect__'];
  const { isVisible, toggleSeries } = useSeriesToggle(legendKeysWithPerfect);
  const { chartWidth, chartHeight } = useChartLegend({ width, height, position: 'top' });
  const { margin, axis, grid } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<CalibrationTooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({ domain: [0, 1], range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: [0, 1], range: [innerHeight, 0] });
  const rScale = scaleSqrt({ domain: [0, maxCount], range: [mergedStyles.dot.minR, mergedStyles.dot.maxR] });

  const legendItems: LegendItem[] = [
    ...models.map((model, i) => ({
      key: model,
      label: model,
      color: seriesColors[i % seriesColors.length],
      shape: 'circle' as const,
    })),
    { key: '__perfect__', label: 'Perfect', color: mergedStyles.diagonalLine.stroke, shape: 'dashed-line' as const },
  ];

  let dotIdx = 0;

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} position="top" />
      <CartesianFrame
        width={chartWidth}
        height={chartHeight}
        margin={margin}
        xScale={xScale}
        yScale={yScale}
        axis={axis}
        grid={grid}
        useSmartAxis
        showGridColumns
        numTicksX={5}
        numTicksY={5}
        tickFormatX={(v) => `${v}`}
        tickFormatY={(v) => `${v}`}
        onLabelTooltip={onLabelTooltip}
      >
        {/* Perfect calibration diagonal */}
        {isVisible('__perfect__') && (
          <line
            x1={xScale(0)}
            y1={yScale(0)}
            x2={xScale(1)}
            y2={yScale(1)}
            stroke={mergedStyles.diagonalLine.stroke}
            strokeWidth={mergedStyles.diagonalLine.strokeWidth}
            strokeDasharray={mergedStyles.diagonalLine.strokeDasharray}
            pointerEvents="none"
          />
        )}

        {/* Per-model connecting lines + dots */}
        {models.map((model, mi) => {
          if (!isVisible(model)) return null;
          const points = seriesData[model] ?? [];
          const color = seriesColors[mi % seriesColors.length];
          const clipId = `cal-clip-${uid}-${mi}`;

          return (
            <g key={`model-${uid}-${model}`}>
              {/* Connecting line with clip reveal */}
              <defs>
                <clipPath id={clipId}>
                  {animate ? (
                    <motion.rect
                      x={0} y={0}
                      height={innerHeight + margin.top}
                      variants={clipVariants}
                      initial="hidden"
                      animate={inView ? 'visible' : 'hidden'}
                      transition={clipTransitionFn(mi)}
                      style={{ width: innerWidth + margin.right }}
                    />
                  ) : (
                    <rect x={0} y={0} width={innerWidth + margin.right} height={innerHeight + margin.top} />
                  )}
                </clipPath>
              </defs>
              <g clipPath={`url(#${clipId})`}>
                <LinePath
                  data={points}
                  x={(d) => xScale(getPredicted(d))}
                  y={(d) => yScale(getObserved(d))}
                  curve={curveMonotoneX}
                  stroke={color}
                  strokeWidth={mergedStyles.line.strokeWidth}
                />
              </g>

              {/* Dots sized by count */}
              {points.map((d) => {
                const currentIdx = dotIdx++;
                const cx = xScale(getPredicted(d));
                const cy = yScale(getObserved(d));
                const r = rScale(getCount(d));
                const isHovered = hoveredIndex === currentIdx;

                return (
                  <AnimatedElement
                    key={`dot-${uid}-${model}-${getPredicted(d)}`}
                    animate={animate}
                    element="circle"
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill={color}
                    fillOpacity={isHovered ? 1 : mergedStyles.fillOpacity}
                    stroke={mergedStyles.dot.stroke}
                    strokeWidth={isHovered ? mergedStyles.dot.strokeWidth + 1 : mergedStyles.dot.strokeWidth}
                    variants={dotVariants}
                    custom={currentIdx}
                    style={{ cursor: 'pointer' }}
                    onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                      handleMouseMove(e, currentIdx, {
                        predicted: getPredicted(d),
                        observed: getObserved(d),
                        count: getCount(d),
                        model,
                        error: Math.abs(getPredicted(d) - getObserved(d)),
                      })
                    }
                    onMouseLeave={handleMouseLeave}
                  />
                );
              })}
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
            resolveY: (v) => yScale(Number(v)) ?? null,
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

      <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
        {(td) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{td.model}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
              <span>Predicted:</span>
              <strong>{td.predicted.toFixed(2)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
              <span>Observed:</span>
              <strong>{td.observed.toFixed(2)}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
              <span>Samples:</span>
              <strong>{td.count.toLocaleString()}</strong>
            </div>
            <div style={{ fontSize: 11, color: td.error > 0.1 ? tokens.colors.series.red : tokens.colors.textMuted, marginTop: 2 }}>
              Calibration error: {td.error.toFixed(3)}
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
