import React from 'react';
import { scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { resolveData, getYear, getAdoption, phases } from './SCurveChart.data';
import type { SCurveDatum } from './SCurveChart.data';
import { createScurveStyles } from './SCurveChart.styles';
import { createSCurveChartMotion, curveVariants as __curveVariants_default, phaseZoneVariants as __phaseZoneVariants_default, phaseLabelVariants as __phaseLabelVariants_default, phaseLineVariants as __phaseLineVariants_default } from './SCurveChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function SCurveChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createScurveStyles,
    createMotion: createSCurveChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const curveVariants = (motionResult?.curveVariants ?? __curveVariants_default) as typeof __curveVariants_default;
  const phaseZoneVariants = (motionResult?.phaseZoneVariants ?? __phaseZoneVariants_default) as typeof __phaseZoneVariants_default;
  const phaseLabelVariants = (motionResult?.phaseLabelVariants ?? __phaseLabelVariants_default) as typeof __phaseLabelVariants_default;
  const phaseLineVariants = (motionResult?.phaseLineVariants ?? __phaseLineVariants_default) as typeof __phaseLineVariants_default;

  const { scurveData: __data, phaseBoundaryYears } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, curve, phaseFill, phaseLine, phaseLabel } = mergedStyles;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ year: number; adoption: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({ domain: [0, 20], range: [0, innerWidth], nice: true });
  const yScale = scaleLinear({ domain: [0, 100], range: [innerHeight, 0], nice: true });

  /** Pixel X positions for each phase boundary year */
  const boundaryXs = phaseBoundaryYears.map((yr) => xScale(yr) ?? 0);

  /** Phase zone rects: from boundary to boundary */
  const phaseZones = phases.map((phase, i) => {
    const xStart = i === 0 ? 0 : boundaryXs[i - 1];
    const xEnd = i === phases.length - 1 ? innerWidth : boundaryXs[i];
    return { ...phase, xStart, xEnd, color: phaseFill.colors[i] };
  });

  /** Build the SVG path string for the curve */
  const curvePath = __data
    .map((d, idx) => {
      const x = xScale(getYear(d)) ?? 0;
      const y = yScale(getAdoption(d)) ?? 0;
      return `${idx === 0 ? 'M' : 'L'}${x},${y}`;
    })
    .join(' ');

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
        numTicksX={5}
        tickFormatY={((v: unknown) => `${v}%`) as (v: unknown) => string}
        xAxisTitle="Time (Years)"
        yAxisTitle="Market Adoption"
        onLabelTooltip={onLabelTooltip}
      >
          {/* Phase zone backgrounds */}
          {phaseZones.map((zone, i) => (
            <AnimatedElement
              key={`zone-${uid}-${i}`}
              animate={animate}
              element="rect"
              x={zone.xStart}
              y={0}
              width={Math.max(0, zone.xEnd - zone.xStart)}
              height={innerHeight}
              fill={zone.color}
              opacity={phaseFill.opacity}
              variants={phaseZoneVariants}
              custom={i}
            />
          ))}

          {/* Phase boundary vertical dashed lines */}
          {boundaryXs.map((bx, i) => (
            <AnimatedElement
              key={`bline-${uid}-${i}`}
              animate={animate}
              element="line"
              x1={bx}
              y1={0}
              x2={bx}
              y2={innerHeight}
              stroke={phaseLine.stroke}
              strokeWidth={phaseLine.strokeWidth}
              strokeDasharray={phaseLine.strokeDasharray}
              opacity={phaseLine.opacity}
              variants={phaseLineVariants}
              custom={i}
            />
          ))}

          {/* Phase labels at top */}
          {phaseZones.map((zone, i) => {
            const cx = (zone.xStart + zone.xEnd) / 2;
            return (
              <AnimatedElement
                key={`plabel-${uid}-${i}`}
                animate={animate}
                element="text"
                x={cx}
                y={-8}
                textAnchor="middle"
                fill={phaseLabel.fill}
                fontSize={phaseLabel.fontSize}
                fontFamily={phaseLabel.fontFamily}
                fontWeight={phaseLabel.fontWeight}
                variants={phaseLabelVariants}
                custom={i}
              >
                {zone.label}
              </AnimatedElement>
            );
          })}

          {/* S-Curve line */}
          <AnimatedElement
            animate={animate}
            element="path"
            d={curvePath}
            fill={curve.fill}
            stroke={curve.stroke}
            strokeWidth={curve.strokeWidth}
            strokeLinejoin="round"
            strokeLinecap="round"
            variants={curveVariants}
          />

          {/* Invisible hover targets for tooltip */}
          {__data.map((d, i) => {
            const x = xScale(getYear(d)) ?? 0;
            const y = yScale(getAdoption(d)) ?? 0;
            return (
              <circle
                key={`hit-${uid}-${i}`}
                cx={x}
                cy={y}
                r={6}
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onMouseMove={(e) =>
                  handleMouseMove(e, i, { year: getYear(d), adoption: getAdoption(d) })
                }
                onMouseLeave={handleMouseLeave}
              />
            );
          })}

          {/* Hovered dot indicator */}
          {hoveredIndex != null && (() => {
            const d = __data[hoveredIndex];
            if (!d) return null;
            const x = xScale(getYear(d)) ?? 0;
            const y = yScale(getAdoption(d)) ?? 0;
            return (
              <circle
                cx={x}
                cy={y}
                r={4}
                fill={curve.stroke}
                stroke={tokens.colors.bg}
                strokeWidth={2}
                pointerEvents="none"
              />
            );
          })()}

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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Year {data.year.toFixed(1)}</div>
            <div>Adoption: {data.adoption.toFixed(1)}%</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
