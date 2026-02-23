import React, { useCallback } from 'react';
import { LinePath, AreaClosed } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scaleLinear } from '@visx/scale';
import { motion } from 'framer-motion';
import { useChartInView } from '@core/motion';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, CartesianFrame } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { useChartLegend } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useZoomableChart } from '@core/hooks';
import { ZoomControls } from '@core/components';
import { AxisZoomStrip } from '@core/components';
import { createValueFormatter } from '@core/utils';
import { getEpoch, getLoss, resolveData } from './LossCurveChart.data';
import type { LossCurveDatum, LossSeriesKey } from './LossCurveChart.data';
import { createLossCurveStyles } from './LossCurveChart.styles';
import { createLossCurveMotion, clipVariants as __clipVariants_default, clipTransition as __clipTransition_default, gapVariants as __gapVariants_default } from './LossCurveChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { AnimatedElement } from '@core/components';
import type { LegendItem } from '@core/components';
import { bisector } from 'd3-array';

const bisectEpoch = bisector<LossCurveDatum, number>((d) => d.epoch).left;

interface TooltipData {
  epoch: number;
  trainLoss: number;
  valLoss: number;
  gap: number;
}

export function LossCurveChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createLossCurveStyles,
    createMotion: createLossCurveMotion,
    styleOverrides,
    motionOverrides,
  });
  const inView = useChartInView();
  const clipVariants = (motionResult?.clipVariants ?? __clipVariants_default) as typeof __clipVariants_default;
  const clipTransitionFn = (motionResult?.clipTransition ?? __clipTransition_default) as typeof __clipTransition_default;
  const gapVariants = (motionResult?.gapVariants ?? __gapVariants_default) as typeof __gapVariants_default;

  const { seriesKeys: __keys, seriesData, maxEpoch, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const formatLoss = React.useMemo(() => createValueFormatter(yDomain[1]), [yDomain]);

  const { isVisible, toggleSeries } = useSeriesToggle(__keys);
  const { chartWidth, chartHeight } = useChartLegend({ width, height, position: 'top' });
  const { margin, axis, grid } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  const fullXDomain: [number, number] = [1, maxEpoch];
  const { zoomDomain, isZoomed, resetZoom, handlePan, filterData, fullDomain: resolvedFullDomain, handleStripBrush, handleZoomWheel, zoomContainerRef, scalesRef, zoomIn, zoomOut } = useZoomableChart({ fullXDomain, innerWidth });

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const zoomedXDomain = zoomDomain ?? [1, maxEpoch];
  const xScale = scaleLinear({ domain: zoomedXDomain, range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: yDomain, range: [innerHeight, 0], nice: true });

  scalesRef.current = { xScale, yScale };

  const trainData = seriesData['train'] ?? [];
  const valData = seriesData['validation'] ?? [];
  const filteredTrain = filterData(trainData, (d) => getEpoch(d));
  const filteredVal = filterData(valData, (d) => getEpoch(d));

  // Build gap area data (area between val and train where val > train)
  const gapData = filteredTrain.map((t, i) => {
    const v = filteredVal[i];
    return { epoch: t.epoch, trainLoss: t.loss, valLoss: v ? v.loss : t.loss };
  }).filter((d) => d.valLoss > d.trainLoss);

  const handleTooltip = useCallback((event: React.MouseEvent<SVGRectElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const chartX = event.clientX - rect.left;
    const epoch = Math.round(xScale.invert(chartX));
    const clamped = Math.max(1, Math.min(maxEpoch, epoch));

    const tMatch = trainData.find((d) => d.epoch === clamped);
    const vMatch = valData.find((d) => d.epoch === clamped);
    const trainLoss = tMatch ? tMatch.loss : 0;
    const valLoss = vMatch ? vMatch.loss : 0;

    handleMouseMove(event, clamped, { epoch: clamped, trainLoss, valLoss, gap: valLoss - trainLoss });
  }, [xScale, maxEpoch, trainData, valData, handleMouseMove]);

  const seriesConfig: { key: LossSeriesKey; data: LossCurveDatum[]; style: { stroke: string; strokeWidth: number; strokeDasharray?: string }; shape: 'line' | 'dashed-line' }[] = [
    { key: 'train', data: filteredTrain, style: mergedStyles.trainLine, shape: 'line' },
    { key: 'validation', data: filteredVal, style: mergedStyles.valLine, shape: 'dashed-line' },
  ];

  const legendItems: LegendItem[] = __keys.map((key) => ({
    key,
    label: mergedStyles.series[key as keyof typeof mergedStyles.series]?.label ?? key,
    color: mergedStyles.series[key as keyof typeof mergedStyles.series]?.color ?? tokens.colors.textPrimary,
    shape: key === 'validation' ? 'dashed-line' as const : 'line' as const,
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
        svgRef={zoomContainerRef as React.Ref<SVGSVGElement>}
        numTicksX={Math.min(10, maxEpoch)}
        tickFormatX={(v) => `${v}`}
        tickFormatY={formatLoss as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
        {/* Overfitting gap fill */}
        {isVisible('train') && isVisible('validation') && gapData.length > 0 && (
          <AnimatedElement animate={animate} element="g" variants={gapVariants}>
            <AreaClosed
              data={gapData}
              x={(d) => xScale(d.epoch)}
              y0={(d) => yScale(d.trainLoss)}
              y1={(d) => yScale(d.valLoss)}
              yScale={yScale}
              curve={curveMonotoneX}
              fill={mergedStyles.gapFill.fill}
              fillOpacity={mergedStyles.gapFill.fillOpacity}
            />
          </AnimatedElement>
        )}

        {/* Lines */}
        {seriesConfig.map((sc, ci) => {
          if (!isVisible(sc.key)) return null;
          const clipId = `loss-clip-${uid}-${ci}`;
          return (
            <g key={`line-${uid}-${sc.key}`}>
              <defs>
                <clipPath id={clipId}>
                  {animate ? (
                    <motion.rect
                      x={0} y={0}
                      height={innerHeight + margin.top}
                      variants={clipVariants}
                      initial="hidden"
                      animate={inView ? 'visible' : 'hidden'}
                      transition={clipTransitionFn(ci)}
                      style={{ width: innerWidth + margin.right }}
                    />
                  ) : (
                    <rect x={0} y={0} width={innerWidth + margin.right} height={innerHeight + margin.top} />
                  )}
                </clipPath>
              </defs>
              <g clipPath={`url(#${clipId})`}>
                <LinePath
                  data={sc.data}
                  x={(d) => xScale(getEpoch(d))}
                  y={(d) => yScale(getLoss(d))}
                  curve={curveMonotoneX}
                  stroke={sc.style.stroke}
                  strokeWidth={sc.style.strokeWidth}
                  strokeDasharray={(sc.style as any).strokeDasharray}
                />
              </g>
            </g>
          );
        })}

        {/* Tooltip crosshair */}
        {tooltipProps.tooltipOpen && tooltipProps.tooltipData && (
          <line
            x1={xScale(tooltipProps.tooltipData.epoch)}
            x2={xScale(tooltipProps.tooltipData.epoch)}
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
          onWheel={handleZoomWheel}
        />

        {resolvedFullDomain && (
          <AxisZoomStrip
            innerWidth={innerWidth}
            innerHeight={innerHeight}
            zoomDomain={zoomDomain}
            fullDomain={resolvedFullDomain}
            onBrushEnd={handleStripBrush}
            onPan={handlePan}
            onReset={resetZoom}
          />
        )}
      </CartesianFrame>
      <ZoomControls isZoomed={isZoomed} onReset={resetZoom} onZoomIn={zoomIn} onZoomOut={zoomOut} marginBottom={margin.bottom} marginRight={margin.right} />
      <AxisLabelTooltip tooltip={axisTooltip} />

      <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
        {(td) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Epoch {td.epoch}</div>
            {isVisible('train') && (
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ display: 'inline-block', width: 12, height: 2, backgroundColor: mergedStyles.trainLine.stroke }} />
                  Training
                </span>
                <strong>{td.trainLoss.toFixed(3)}</strong>
              </div>
            )}
            {isVisible('validation') && (
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ display: 'inline-block', width: 12, height: 2, backgroundColor: mergedStyles.valLine.stroke, borderTop: '1px dashed' }} />
                  Validation
                </span>
                <strong>{td.valLoss.toFixed(3)}</strong>
              </div>
            )}
            {isVisible('train') && isVisible('validation') && td.gap > 0 && (
              <div style={{ fontSize: 11, color: tokens.colors.series.red, marginTop: 2 }}>
                Gap: +{td.gap.toFixed(3)} (overfitting)
              </div>
            )}
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
