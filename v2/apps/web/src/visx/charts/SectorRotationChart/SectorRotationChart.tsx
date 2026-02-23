import React from 'react';
import { scaleLinear, scaleSqrt } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { resolveData } from './SectorRotationChart.data';
import type { SectorDatum } from './SectorRotationChart.data';
import { createSectorRotationStyles } from './SectorRotationChart.styles';
import { createSectorRotationChartMotion, bubbleVariants as __bubbleVariants_default, labelVariants as __labelVariants_default, quadrantBgVariants as __quadrantBgVariants_default, crosshairVariants as __crosshairVariants_default } from './SectorRotationChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function SectorRotationChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createSectorRotationStyles,
    createMotion: createSectorRotationChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const bubbleVariants = (motionResult?.bubbleVariants ?? __bubbleVariants_default) as typeof __bubbleVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;
  const quadrantBgVariants = (motionResult?.quadrantBgVariants ?? __quadrantBgVariants_default) as typeof __quadrantBgVariants_default;
  const crosshairVariants = (motionResult?.crosshairVariants ?? __crosshairVariants_default) as typeof __crosshairVariants_default;

  const { sectorData: __data, xDomain, yDomain, weightDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ name: string; relPerf: number; momentum: number; weight: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const { margin, axis, quadrant, bubble, crosshair, sectorLabel, quadrantLabel } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({ domain: xDomain, range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: yDomain, range: [innerHeight, 0] });
  const rScale = scaleSqrt({ domain: weightDomain, range: [bubble.minRadius, bubble.maxRadius] });

  const originX = xScale(0);
  const originY = yScale(0);

  const getQuadrantColor = (relPerf: number, mom: number) => {
    if (relPerf >= 0 && mom >= 0) return quadrant.leading;
    if (relPerf >= 0 && mom < 0) return quadrant.weakening;
    if (relPerf < 0 && mom >= 0) return quadrant.improving;
    return quadrant.lagging;
  };

  const quadrants = [
    { label: 'Leading', x: originX + (innerWidth - originX) / 2, y: originY / 2 },
    { label: 'Weakening', x: originX + (innerWidth - originX) / 2, y: originY + (innerHeight - originY) / 2 },
    { label: 'Lagging', x: originX / 2, y: originY + (innerHeight - originY) / 2 },
    { label: 'Improving', x: originX / 2, y: originY / 2 },
  ];

  const quadrantRects = [
    { x: originX, y: 0, w: innerWidth - originX, h: originY, fill: quadrant.leading },
    { x: originX, y: originY, w: innerWidth - originX, h: innerHeight - originY, fill: quadrant.weakening },
    { x: 0, y: originY, w: originX, h: innerHeight - originY, fill: quadrant.lagging },
    { x: 0, y: 0, w: originX, h: originY, fill: quadrant.improving },
  ];

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width}
        height={height}
        margin={margin}
        xScale={xScale}
        yScale={yScale}
        axis={axis}
        grid={{ stroke: 'transparent', strokeOpacity: 0, strokeDasharray: '' }}
        useSmartAxis
        numTicksX={6}
        tickFormatX={((v: unknown) => `${Number(v) > 0 ? '+' : ''}${Number(v)}%`) as (v: unknown) => string}
        tickFormatY={((v: unknown) => `${Number(v) > 0 ? '+' : ''}${Number(v)}%`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
          {/* Quadrant backgrounds */}
          {quadrantRects.map((q, i) => (
            <AnimatedElement
              key={`quad-bg-${uid}-${i}`}
              animate={animate}
              element="rect"
              x={q.x}
              y={q.y}
              width={Math.max(0, q.w)}
              height={Math.max(0, q.h)}
              fill={q.fill}
              opacity={quadrant.bgOpacity}
              variants={quadrantBgVariants}
            />
          ))}

          {/* Quadrant labels */}
          {quadrants.map((q) => (
            <text
              key={`ql-${uid}-${q.label}`}
              x={q.x}
              y={q.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={quadrantLabel.fill}
              fontSize={quadrantLabel.fontSize}
              fontFamily={quadrantLabel.fontFamily}
              fontWeight={quadrantLabel.fontWeight}
              opacity={quadrantLabel.opacity}
            >
              {q.label}
            </text>
          ))}

          {/* Crosshair lines at origin */}
          <AnimatedElement
            animate={animate}
            element="g"
            variants={crosshairVariants}
          >
            <line x1={originX} y1={0} x2={originX} y2={innerHeight} stroke={crosshair.stroke} strokeWidth={crosshair.strokeWidth} strokeDasharray={crosshair.strokeDasharray} />
            <line x1={0} y1={originY} x2={innerWidth} y2={originY} stroke={crosshair.stroke} strokeWidth={crosshair.strokeWidth} strokeDasharray={crosshair.strokeDasharray} />
          </AnimatedElement>

          {/* Bubbles */}
          {__data.map((d, i) => {
            const cx = xScale(d.relativePerformance);
            const cy = yScale(d.momentum);
            const r = rScale(d.weight);
            const color = getQuadrantColor(d.relativePerformance, d.momentum);
            const isHovered = hoveredIndex === i;

            return (
              <g key={`sector-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="circle"
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={color}
                  fillOpacity={isHovered ? 0.9 : bubble.fillOpacity}
                  stroke={color}
                  strokeWidth={isHovered ? 2.5 : bubble.strokeWidth}
                  strokeOpacity={bubble.strokeOpacity}
                  variants={bubbleVariants}
                  custom={i}
                  style={{ transformOrigin: `${cx}px ${cy}px`, cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, i, { name: d.name, relPerf: d.relativePerformance, momentum: d.momentum, weight: d.weight })
                  }
                  onMouseLeave={handleMouseLeave}
                />

                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={cx}
                  y={cy - r - 4}
                  textAnchor="middle"
                  fill={sectorLabel.fill}
                  fontSize={sectorLabel.fontSize}
                  fontFamily={sectorLabel.fontFamily}
                  fontWeight={sectorLabel.fontWeight}
                  variants={labelVariants}
                  custom={i}
                  pointerEvents="none"
                >
                  {d.name}
                </AnimatedElement>
              </g>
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

          {/* X-axis label */}
          <text
            x={innerWidth / 2}
            y={innerHeight + 36}
            textAnchor="middle"
            fill={axis.labelColor}
            fontSize={axis.labelFontSize}
            fontFamily={axis.labelFontFamily}
          >
            Relative Performance
          </text>
      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.name}</div>
            <div>Rel. Performance: {data.relPerf > 0 ? '+' : ''}{data.relPerf.toFixed(1)}%</div>
            <div>Momentum: {data.momentum > 0 ? '+' : ''}{data.momentum.toFixed(1)}%</div>
            <div>Weight: {data.weight.toFixed(1)}%</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
