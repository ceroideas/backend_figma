import React from 'react';
import { LinePath } from '@visx/shape';
import { curveStepAfter } from '@visx/curve';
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
import { AnnotationLayer } from '@core/components';
import { useChartInView } from '@core/motion';
import { getPeriod, getValue, getLabel, resolveData } from './StepLineChart.data';
import type { StepLineDatum } from './StepLineChart.data';
import { createStepLineStyles } from './StepLineChart.styles';
import { createStepLineChartMotion, clipTransition as __clipTransition_default, dotVariants as __dotVariants_default } from './StepLineChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';

export function StepLineChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createStepLineStyles,
    createMotion: createStepLineChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const inView = useChartInView();
  const clipTransition = motionResult?.clipTransition ?? __clipTransition_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;

  const { stepLineData: __data, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ label: string; value: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const fullXDomain: [number, number] = [xDomain[0], xDomain[1]];
  const zoom = useZoomableChart({ fullXDomain, innerWidth });
  const visibleData = zoom.filterData(__data, getPeriod);

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const clipId = `stepline-clip-${uid}`;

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
        numTicksX={12}
        tickFormatX={((v: unknown) => {
          const d = __data.find((item) => item.period === Number(v));
          return d ? getLabel(d) : '';
        }) as (v: unknown) => string}
        tickFormatY={((v: unknown) => `$${v}`) as (v: unknown) => string}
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

          <g clipPath={`url(#${clipId})`}>
            <LinePath
              data={visibleData}
              x={(d) => xScale(getPeriod(d)) ?? 0}
              y={(d) => yScale(getValue(d)) ?? 0}
              curve={curveStepAfter}
              stroke={mergedStyles.lineColor}
              strokeWidth={mergedStyles.lineWidth}
            />

            {visibleData.map((d, i) => {
              const cx = xScale(getPeriod(d)) ?? 0;
              const cy = yScale(getValue(d)) ?? 0;
              return (
                <AnimatedElement
                  key={`dot-${uid}-${i}`}
                  animate={animate}
                  element="circle"
                  cx={cx}
                  cy={cy}
                  r={mergedStyles.dotRadius}
                  fill={mergedStyles.dotFill}
                  stroke={mergedStyles.dotStroke}
                  strokeWidth={mergedStyles.dotStrokeWidth}
                  variants={dotVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, i, { label: getLabel(d), value: getValue(d) })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
              );
            })}
          </g>

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                const num = typeof v === 'string' ? parseFloat(v) : v;
                return xScale(num) ?? null;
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
            <div>Price: ${data.value}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
