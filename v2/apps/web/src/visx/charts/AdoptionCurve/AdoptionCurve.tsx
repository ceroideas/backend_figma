import React, { useCallback } from 'react';
import { AreaClosed, Bar } from '@visx/shape';
import { curveBasis } from '@visx/curve';
import { scaleLinear } from '@visx/scale';
import { localPoint } from '@visx/event';

import { segments, getX, getY, xDomain, resolveData } from './AdoptionCurve.data';
import type { AdoptionDatum } from './AdoptionCurve.data';
import type { AdoptionSegment } from './AdoptionCurve.data';
import { createAdoptionStyles } from './AdoptionCurve.styles';
import { createAdoptionCurveMotion, clipVariants as __clipVariants_default, labelVariants as __labelVariants_default, boundaryVariants as __boundaryVariants_default } from './AdoptionCurve.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';

/* ── Tooltip datum ──────────────────────────────────────────────────── */

interface TooltipDatum {
  segment: AdoptionSegment;
  x: number;
  y: number;
}

/* ── Component ──────────────────────────────────────────────────────── */

export function AdoptionCurve({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createAdoptionStyles,
    createMotion: createAdoptionCurveMotion,
    styleOverrides,
    motionOverrides,
  });
  const clipVariants = (motionResult?.clipVariants ?? __clipVariants_default) as typeof __clipVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;
  const boundaryVariants = (motionResult?.boundaryVariants ?? __boundaryVariants_default) as typeof __boundaryVariants_default;

  const { curveData: __data, yMax, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid } = mergedStyles;

  const { hoveredKey, handleMouseLeave, tooltipProps, showTooltip } =
    useChartTooltip<TooltipDatum>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  /* ── Scales ─────────────────────────────────────────────────────── */

  const xScale = scaleLinear({ domain: xDomain, range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: yDomain, range: [innerHeight, 0], nice: true });

  /* ── Per-segment data slices ────────────────────────────────────── */

  const segmentSlices = segments.map((seg) =>
    __data.filter((d) => d.x >= seg.xStart && d.x <= seg.xEnd),
  );

  /* ── Tooltip handler ────────────────────────────────────────────── */

  const handleTooltip = useCallback(
    (event: React.MouseEvent<SVGRectElement> | React.TouchEvent<SVGRectElement>) => {
      const coords = localPoint(event);
      if (!coords) return;
      const chartX = coords.x - margin.left;
      const xVal = xScale.invert(chartX);

      // Find which segment the cursor is in
      const seg = segments.find((s) => xVal >= s.xStart && xVal < s.xEnd)
        ?? segments[segments.length - 1];

      // Nearest data point
      let nearest = __data[0];
      let minDist = Infinity;
      for (const d of __data) {
        const dist = Math.abs(d.x - xVal);
        if (dist < minDist) {
          minDist = dist;
          nearest = d;
        }
      }

      showTooltip({
        tooltipData: { segment: seg, x: nearest.x, y: nearest.y },
        tooltipLeft: xScale(nearest.x) + margin.left,
        tooltipTop: yScale(nearest.y) + margin.top,
      });
    },
    [xScale, yScale, margin, showTooltip, __data],
  );

  /* ── Unique clip IDs per segment ────────────────────────────────── */

  const clipIds = segments.map((seg) => `adoption-clip-${seg.key}-${uid}`);

  /* ── Boundary x positions (all inner boundaries, excluding 0 and 100) */

  const boundaries = segments.slice(0, -1).map((seg) => seg.xEnd);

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
        numTicksX={0}
        tickFormatY={((v: unknown) => `${(Number(v) * 100).toFixed(0)}%`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
          {/* Clip paths for each segment */}
          <defs>
            {segments.map((seg, i) => {
              const x1 = xScale(seg.xStart);
              const x2 = xScale(seg.xEnd);
              return (
                <clipPath key={clipIds[i]} id={clipIds[i]}>
                  <AnimatedElement
                    animate={animate}
                    element="rect"
                    x={x1}
                    y={0}
                    height={innerHeight}
                    width={x2 - x1}
                    variants={clipVariants}
                    custom={i}
                  />
                </clipPath>
              );
            })}
          </defs>

          {/* Coloured area segments */}
          {segments.map((seg, i) => (
            <g key={`area-${uid}-${seg.key}`} clipPath={`url(#${clipIds[i]})`}>
              <AreaClosed
                data={segmentSlices[i]}
                x={(d) => xScale(getX(d)) ?? 0}
                y={(d) => yScale(getY(d)) ?? 0}
                yScale={yScale}
                curve={curveBasis}
                fill={mergedStyles.segmentColors[seg.key]}
                fillOpacity={mergedStyles.fillOpacity}
              />
            </g>
          ))}

          {/* Boundary dashed lines */}
          {boundaries.map((bx, i) => {
            const px = xScale(bx);
            return (
              <AnimatedElement
                key={`boundary-${uid}-${i}`}
                animate={animate}
                element="line"
                x1={px}
                y1={0}
                x2={px}
                y2={innerHeight}
                stroke={mergedStyles.boundaryStroke}
                strokeWidth={mergedStyles.boundaryStrokeWidth}
                strokeDasharray={mergedStyles.boundaryDash}
                variants={boundaryVariants}
                custom={i}
              />
            );
          })}

          {/* Segment labels + percentages */}
          {segments.map((seg, i) => {
            const midX = xScale((seg.xStart + seg.xEnd) / 2);
            return (
              <g key={`label-${uid}-${seg.key}`}>
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={midX}
                  y={innerHeight + 20}
                  textAnchor="middle"
                  fontSize={mergedStyles.labelFontSize}
                  fontFamily={mergedStyles.labelFontFamily}
                  fill={mergedStyles.labelColor}
                  fontWeight={600}
                  variants={labelVariants}
                  custom={i}
                >
                  {seg.label}
                </AnimatedElement>
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={midX}
                  y={innerHeight + 34}
                  textAnchor="middle"
                  fontSize={mergedStyles.percentageFontSize}
                  fontFamily={mergedStyles.labelFontFamily}
                  fill={mergedStyles.percentageColor}
                  variants={labelVariants}
                  custom={i}
                >
                  {seg.percentage}
                </AnimatedElement>
              </g>
            );
          })}

          {/* Tooltip overlay rect */}
          <Bar
            x={0}
            y={0}
            width={innerWidth}
            height={innerHeight}
            fill="transparent"
            onMouseMove={handleTooltip}
            onTouchMove={handleTooltip}
            onMouseLeave={handleMouseLeave}
            onTouchEnd={handleMouseLeave}
          />

          {/* Tooltip crosshair */}
          {tooltipProps.tooltipOpen && tooltipProps.tooltipData && (
            <>
              <circle
                cx={xScale(tooltipProps.tooltipData.x)}
                cy={yScale(tooltipProps.tooltipData.y)}
                r={4}
                fill={mergedStyles.segmentColors[tooltipProps.tooltipData.segment.key]}
                stroke={tokens.colors.surface}
                strokeWidth={2}
                pointerEvents="none"
              />
            </>
          )}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => xScale(Number(v)) ?? null,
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
              <span
                style={{
                  display: 'inline-block',
                  width: 10,
                  height: 10,
                  borderRadius: 2,
                  backgroundColor: mergedStyles.segmentColors[data.segment.key],
                  marginRight: 6,
                  verticalAlign: 'middle',
                }}
              />
              {data.segment.label}
            </div>
            <div>
              Percentage: <strong>{data.segment.percentage}</strong>
            </div>
            <div style={{ fontSize: 11, color: tokens.colors.textMuted, marginTop: 2 }}>
              Rate: {(data.y * 100).toFixed(1)}%
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
