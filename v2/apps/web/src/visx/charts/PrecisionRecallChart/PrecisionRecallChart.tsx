import React, { useCallback } from 'react';
import { LinePath, AreaClosed } from '@visx/shape';
import { curveStepAfter } from '@visx/curve';
import { scaleLinear } from '@visx/scale';
import { motion } from 'framer-motion';
import { useChartInView } from '@core/motion';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, CartesianFrame } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { AnimatedElement } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { useChartLegend } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { getRecall, getPrecision, resolveData } from './PrecisionRecallChart.data';
import type { PrecisionRecallDatum } from './PrecisionRecallChart.data';
import { createPrecisionRecallStyles } from './PrecisionRecallChart.styles';
import { createPrecisionRecallMotion, clipVariants as __clipVariants_default, clipTransition as __clipTransition_default, areaVariants as __areaVariants_default } from './PrecisionRecallChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import type { LegendItem } from '@core/components';

interface TooltipData {
  recall: number;
  values: { model: string; precision: number; color: string }[];
}

export function PrecisionRecallChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createPrecisionRecallStyles,
    createMotion: createPrecisionRecallMotion,
    styleOverrides,
    motionOverrides,
  });
  const inView = useChartInView();
  const clipVariants = (motionResult?.clipVariants ?? __clipVariants_default) as typeof __clipVariants_default;
  const clipTransitionFn = (motionResult?.clipTransition ?? __clipTransition_default) as typeof __clipTransition_default;
  const areaVariants = (motionResult?.areaVariants ?? __areaVariants_default) as typeof __areaVariants_default;

  const { models, seriesData, aucMap } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const seriesColors = mergedStyles.seriesColors as readonly string[];
  const { isVisible, toggleSeries } = useSeriesToggle(models);
  const { chartWidth, chartHeight } = useChartLegend({ width, height, position: 'top' });
  const { margin, axis, grid } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({ domain: [0, 1], range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: [0, 1], range: [innerHeight, 0] });

  const handleTooltip = useCallback((event: React.MouseEvent<SVGRectElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const chartX = event.clientX - rect.left;
    const recall = Math.max(0, Math.min(1, xScale.invert(chartX)));

    const values = models
      .filter((m) => isVisible(m))
      .map((model, mi) => {
        const points = seriesData[model] ?? [];
        // Find nearest recall point
        let nearest = points[0];
        let minDist = Infinity;
        for (const p of points) {
          const dist = Math.abs(p.recall - recall);
          if (dist < minDist) { minDist = dist; nearest = p; }
        }
        return { model, precision: nearest?.precision ?? 0, color: seriesColors[mi % seriesColors.length] };
      });

    handleMouseMove(event, Math.round(recall * 100), { recall: Math.round(recall * 100) / 100, values });
  }, [models, seriesData, xScale, handleMouseMove, isVisible, seriesColors]);

  const legendItems: LegendItem[] = models.map((model, i) => ({
    key: model,
    label: `${model} (AUC=${aucMap[model]?.toFixed(2) ?? '?'})`,
    color: seriesColors[i % seriesColors.length],
    shape: 'line' as const,
  }));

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
        {/* Per-model area + line */}
        {models.map((model, mi) => {
          if (!isVisible(model)) return null;
          const points = seriesData[model] ?? [];
          const color = seriesColors[mi % seriesColors.length];
          const clipId = `pr-clip-${uid}-${mi}`;

          return (
            <g key={`model-${uid}-${model}`}>
              {/* AUC fill area */}
              <AnimatedElement animate={animate} element="g" variants={areaVariants} custom={mi}>
                <AreaClosed
                  data={points}
                  x={(d) => xScale(getRecall(d))}
                  y={(d) => yScale(getPrecision(d))}
                  yScale={yScale}
                  curve={curveStepAfter}
                  fill={color}
                  fillOpacity={mergedStyles.areaOpacity}
                />
              </AnimatedElement>

              {/* Line with clip reveal */}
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
                  x={(d) => xScale(getRecall(d))}
                  y={(d) => yScale(getPrecision(d))}
                  curve={curveStepAfter}
                  stroke={color}
                  strokeWidth={mergedStyles.line.strokeWidth}
                />
              </g>
            </g>
          );
        })}

        {/* Tooltip crosshair */}
        {tooltipProps.tooltipOpen && tooltipProps.tooltipData && (
          <line
            x1={xScale(tooltipProps.tooltipData.recall)}
            x2={xScale(tooltipProps.tooltipData.recall)}
            y1={0}
            y2={innerHeight}
            stroke={tokens.colors.textMuted}
            strokeWidth={1}
            strokeDasharray="4,4"
            strokeOpacity={0.5}
            pointerEvents="none"
          />
        )}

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

        {/* Mouse overlay */}
        <rect
          x={0} y={0}
          width={innerWidth}
          height={innerHeight}
          fill="transparent"
          onMouseMove={handleTooltip}
          onMouseLeave={handleMouseLeave}
        />
      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />

      <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
        {(td) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Recall: {td.recall.toFixed(2)}</div>
            {td.values.map((v) => (
              <div key={v.model} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 2 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ display: 'inline-block', width: 8, height: 2, backgroundColor: v.color }} />
                  {v.model}
                </span>
                <strong>{v.precision.toFixed(2)}</strong>
              </div>
            ))}
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
