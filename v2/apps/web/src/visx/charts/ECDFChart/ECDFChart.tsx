import React from 'react';
import { scaleLinear } from '@visx/scale';
import { LinePath } from '@visx/shape';
import { curveStepAfter } from '@visx/curve';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useZoomableChart } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { ZoomControls } from '@core/components';
import { AxisZoomStrip } from '@core/components';
import { resolveData, getValue, getCdf } from './ECDFChart.data';
import type { ECDFDatum } from './ECDFChart.data';
import { createEcdfStyles } from './ECDFChart.styles';
import { createECDFChartMotion, clipRevealVariants as __clipRevealVariants_default, dotVariants as __dotVariants_default } from './ECDFChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function ECDFChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createEcdfStyles,
    createMotion: createECDFChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const clipRevealVariants = (motionResult?.clipRevealVariants ?? __clipRevealVariants_default) as typeof __clipRevealVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;

  const { ecdfData: __data, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, line, dot, reference } = mergedStyles;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ value: number; cdf: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Zoom support — continuous x-axis
  const fullXDomain: [number, number] = [xDomain[0], xDomain[1]];
  const zoom = useZoomableChart({ fullXDomain, innerWidth });
  const visibleData = zoom.filterData(__data, getValue);

  const xScale = scaleLinear({
    domain: zoom.zoomDomain ?? xDomain,
    range: [0, innerWidth],
    nice: true,
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
  });

  zoom.scalesRef.current = { xScale };

  // Build step-after path data: include a starting point at (min, 0)
  const currentXDomain = zoom.zoomDomain ?? xDomain;
  const stepData = [
    { value: currentXDomain[0], cdf: 0 },
    ...visibleData,
  ];

  const clipId = `ecdf-clip-${uid}`;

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
        numTicksX={6}
        tickFormatX={((v: unknown) => `${v}ms`) as (v: unknown) => string}
        tickFormatY={((v: unknown) => `${Math.round(Number(v) * 100)}%`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={0} y={0} width={innerWidth} height={innerHeight} />
          </clipPath>
        </defs>

          {/* 50% reference line */}
          <line
            x1={0}
            y1={yScale(0.5)}
            x2={innerWidth}
            y2={yScale(0.5)}
            stroke={reference.color}
            strokeWidth={reference.strokeWidth}
            strokeDasharray={reference.strokeDasharray}
            opacity={reference.opacity}
          />

          {/* Step-after line path */}
          <AnimatedElement
            animate={animate}
            element="g"
            clipPath={`url(#${clipId})`}
            variants={clipRevealVariants}
          >
            <LinePath
              data={stepData}
              x={(d) => xScale(d.value) ?? 0}
              y={(d) => yScale(d.cdf) ?? 0}
              stroke={line.color}
              strokeWidth={line.strokeWidth}
              curve={curveStepAfter}
            />
          </AnimatedElement>

          {/* Data point dots */}
          {visibleData.map((d, i) => {
            const cx = xScale(getValue(d)) ?? 0;
            const cy = yScale(getCdf(d)) ?? 0;
            const isHovered = hoveredIndex === i;

            return (
              <AnimatedElement
                key={`ecdf-dot-${uid}-${i}`}
                animate={animate}
                element="circle"
                cx={cx}
                cy={cy}
                r={isHovered ? (dot.radius ?? 3) + 1 : dot.radius}
                fill={dot.color}
                fillOpacity={isHovered ? 1 : dot.opacity}
                variants={dotVariants}
                custom={i}
                onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                  handleMouseMove(e, i, { value: getValue(d), cdf: getCdf(d) })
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
              resolveX: (v) => xScale(v as number) ?? null,
              resolveY: (v) => yScale(v as number) ?? null,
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Value: {data.value}ms</div>
            <div>Cumulative: {Math.round(data.cdf * 100)}%</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
