import React from 'react';
import { LinePath } from '@visx/shape';
import { scaleLinear } from '@visx/scale';
import { motion } from 'framer-motion';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useZoomableChart } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { ZoomControls } from '@core/components';
import { AxisZoomStrip } from '@core/components';
import { getObservation, getValue, isOutOfControl, resolveData } from './ControlChart.data';
import type { ControlDatum } from './ControlChart.data';
import { createControlStyles } from './ControlChart.styles';
import { createControlChartMotion, clipTransition as __clipTransition_default, limitLineVariants as __limitLineVariants_default, dotVariants as __dotVariants_default } from './ControlChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useChartInView } from '@core/motion';

export function ControlChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createControlStyles,
    createMotion: createControlChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const inView = useChartInView();
  const clipTransition = motionResult?.clipTransition ?? __clipTransition_default;
  const limitLineVariants = (motionResult?.limitLineVariants ?? __limitLineVariants_default) as typeof __limitLineVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;

  const { controlData: __data, controlLimits: limits, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ observation: number; value: number; outOfControl: boolean }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const fullXDomain: [number, number] = [xDomain[0], xDomain[1]];
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const zoom = useZoomableChart({ fullXDomain, innerWidth });
  const visibleData = zoom.filterData(__data, getObservation);

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const clipId = `control-clip-${uid}`;

  const xScale = scaleLinear({
    domain: zoom.zoomDomain ?? xDomain,
    range: [0, innerWidth],
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  zoom.scalesRef.current = { xScale };

  const uclY = yScale(limits.ucl) ?? 0;
  const meanY = yScale(limits.mean) ?? 0;
  const lclY = yScale(limits.lcl) ?? 0;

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
        svgRef={zoom.zoomContainerRef as React.Ref<SVGSVGElement>}
        numTicksX={Math.min(13, Math.floor(innerWidth / 40))}
        tickFormatX={((v: unknown) => `${v}`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
        <defs>
          <clipPath id={clipId}>
            {animate ? (
              <motion.rect
                x={0}
                y={0}
                height={innerHeight + margin.top}
                initial={{ width: 0 }}
                animate={inView ? { width: innerWidth + margin.right } : { width: 0 }}
                transition={clipTransition}
              />
            ) : (
              <rect x={0} y={0} width={innerWidth + margin.right} height={innerHeight + margin.top} />
            )}
          </clipPath>
        </defs>

          {/* Control limit lines (animated fade-in) */}
          {animate ? (
            <motion.g
              variants={limitLineVariants}
              initial="hidden"
              animate={inView ? 'visible' : 'hidden'}
            >
              {/* UCL */}
              <line x1={0} y1={uclY} x2={innerWidth} y2={uclY}
                stroke={mergedStyles.limitLine.stroke}
                strokeWidth={mergedStyles.limitLine.strokeWidth}
                strokeDasharray={mergedStyles.limitLine.strokeDasharray}
              />
              <text x={innerWidth + 4} y={uclY} dy="0.35em"
                fontSize={mergedStyles.labelFontSize}
                fontFamily={mergedStyles.labelFontFamily}
                fill={mergedStyles.limitLine.stroke}
              >UCL</text>
              {/* Mean */}
              <line x1={0} y1={meanY} x2={innerWidth} y2={meanY}
                stroke={mergedStyles.meanLine.stroke}
                strokeWidth={mergedStyles.meanLine.strokeWidth}
                strokeDasharray={mergedStyles.meanLine.strokeDasharray}
              />
              <text x={innerWidth + 4} y={meanY} dy="0.35em"
                fontSize={mergedStyles.labelFontSize}
                fontFamily={mergedStyles.labelFontFamily}
                fill={mergedStyles.meanLine.stroke}
              >Mean</text>
              {/* LCL */}
              <line x1={0} y1={lclY} x2={innerWidth} y2={lclY}
                stroke={mergedStyles.limitLine.stroke}
                strokeWidth={mergedStyles.limitLine.strokeWidth}
                strokeDasharray={mergedStyles.limitLine.strokeDasharray}
              />
              <text x={innerWidth + 4} y={lclY} dy="0.35em"
                fontSize={mergedStyles.labelFontSize}
                fontFamily={mergedStyles.labelFontFamily}
                fill={mergedStyles.limitLine.stroke}
              >LCL</text>
            </motion.g>
          ) : (
            <g>
              <line x1={0} y1={uclY} x2={innerWidth} y2={uclY}
                stroke={mergedStyles.limitLine.stroke}
                strokeWidth={mergedStyles.limitLine.strokeWidth}
                strokeDasharray={mergedStyles.limitLine.strokeDasharray}
              />
              <text x={innerWidth + 4} y={uclY} dy="0.35em"
                fontSize={mergedStyles.labelFontSize}
                fontFamily={mergedStyles.labelFontFamily}
                fill={mergedStyles.limitLine.stroke}
              >UCL</text>
              <line x1={0} y1={meanY} x2={innerWidth} y2={meanY}
                stroke={mergedStyles.meanLine.stroke}
                strokeWidth={mergedStyles.meanLine.strokeWidth}
                strokeDasharray={mergedStyles.meanLine.strokeDasharray}
              />
              <text x={innerWidth + 4} y={meanY} dy="0.35em"
                fontSize={mergedStyles.labelFontSize}
                fontFamily={mergedStyles.labelFontFamily}
                fill={mergedStyles.meanLine.stroke}
              >Mean</text>
              <line x1={0} y1={lclY} x2={innerWidth} y2={lclY}
                stroke={mergedStyles.limitLine.stroke}
                strokeWidth={mergedStyles.limitLine.strokeWidth}
                strokeDasharray={mergedStyles.limitLine.strokeDasharray}
              />
              <text x={innerWidth + 4} y={lclY} dy="0.35em"
                fontSize={mergedStyles.labelFontSize}
                fontFamily={mergedStyles.labelFontFamily}
                fill={mergedStyles.limitLine.stroke}
              >LCL</text>
            </g>
          )}

          {/* Data line (clip-path reveal) */}
          <g clipPath={`url(#${clipId})`}>
            <LinePath
              data={visibleData}
              x={(d) => xScale(getObservation(d)) ?? 0}
              y={(d) => yScale(getValue(d)) ?? 0}
              stroke={mergedStyles.lineColor}
              strokeWidth={mergedStyles.lineWidth}
            />
          </g>

          {/* Data points */}
          {visibleData.map((d, i) => {
            const cx = xScale(getObservation(d)) ?? 0;
            const cy = yScale(getValue(d)) ?? 0;
            const ooc = isOutOfControl(d);
            const fill = ooc ? mergedStyles.outOfControlFill : mergedStyles.dotFill;
            const r = ooc ? mergedStyles.outOfControlRadius : mergedStyles.dotRadius;

            return (
              <AnimatedElement
                key={`dot-${uid}-${i}`}
                animate={animate}
                element="circle"
                cx={cx}
                cy={cy}
                r={r}
                fill={fill}
                stroke={ooc ? tokens.colors.surface : 'none'}
                strokeWidth={ooc ? 2 : 0}
                variants={dotVariants}
                custom={i}
                onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                  handleMouseMove(e, i, { observation: getObservation(d), value: getValue(d), outOfControl: ooc })
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: 'pointer' }}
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

          {/* Zoom wheel handler */}
          <rect
            width={innerWidth}
            height={innerHeight}
            fill="transparent"
            pointerEvents="all"
            onWheel={zoom.handleZoomWheel}
          />

          {/* Zoom strip */}
          <AxisZoomStrip
            innerWidth={innerWidth}
            innerHeight={innerHeight}
            zoomDomain={zoom.zoomDomain}
            fullDomain={zoom.fullDomain!}
            onBrushEnd={zoom.handleStripBrush}
            onPan={zoom.handlePan}
            onReset={zoom.resetZoom}
          />
      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ZoomControls
        isZoomed={zoom.isZoomed}
        onReset={zoom.resetZoom}
        onZoomIn={zoom.zoomIn}
        onZoomOut={zoom.zoomOut}
        marginBottom={margin.bottom}
        marginRight={margin.right}
      />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Observation {data.observation}</div>
            <div>Value: {data.value.toFixed(1)}</div>
            {data.outOfControl && <div style={{ color: tokens.colors.negative }}>Out of Control</div>}
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
