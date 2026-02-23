import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup, useChartTooltip } from '@core/hooks';
import { CartesianFrame, ChartTooltip, AnimatedElement } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { resolveData } from './GradientIntervalChart.data';
import type { GradientIntervalDatum } from './GradientIntervalChart.data';
import { createGradientIntervalStyles } from './GradientIntervalChart.styles';
import { createGradientIntervalMotion, rowVariants as __rowVariants_default } from './GradientIntervalChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface GITooltipData {
  label: string;
  estimate: number;
  q025: number;
  q10: number;
  q25: number;
  q75: number;
  q90: number;
  q975: number;
}

export function GradientIntervalChart({
  width, height, animate = true,
  annotations, editorActive, selectedAnnotationId, onAnnotationSelect,
  styleOverrides, motionOverrides, externalData,
}: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createGradientIntervalStyles,
    createMotion: createGradientIntervalMotion,
    styleOverrides,
    motionOverrides,
  });
  const rowVariants = (motionResult?.rowVariants ?? __rowVariants_default) as typeof __rowVariants_default;

  const __ds = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, band95, band80, band50, dot, zeroLine } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<GITooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({
    domain: __ds.xDomain,
    range: [0, innerWidth],
    nice: true,
  });

  const yScale = scaleBand({
    domain: __ds.yDomain,
    range: [0, innerHeight],
    padding: 0.3,
  });

  const bandHeight = yScale.bandwidth();
  const zeroX = xScale(0) ?? 0;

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
        tickFormatX={((v: unknown) => `${Number(v) > 0 ? '+' : ''}${v}%`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
        {/* Zero reference line */}
        <line
          x1={zeroX} y1={0}
          x2={zeroX} y2={innerHeight}
          stroke={zeroLine.stroke}
          strokeWidth={zeroLine.strokeWidth}
          strokeDasharray={zeroLine.strokeDasharray}
        />

        {__ds.data.map((d, i) => {
          const yPos = yScale(d.label) ?? 0;
          const centerY = yPos + bandHeight / 2;
          const isHovered = hoveredIndex === i;

          return (
            <AnimatedElement
              key={`row-${uid}-${i}`}
              animate={animate}
              element="g"
              variants={rowVariants}
              custom={i}
            >
              {/* 95% band — widest, lightest */}
              <rect
                x={xScale(d.q025) ?? 0}
                y={centerY - (bandHeight * band95.height) / 2}
                width={Math.max(0, (xScale(d.q975) ?? 0) - (xScale(d.q025) ?? 0))}
                height={bandHeight * band95.height}
                fill={band95.fill}
                opacity={isHovered ? band95.opacity * 1.3 : band95.opacity}
                rx={2}
              />

              {/* 80% band */}
              <rect
                x={xScale(d.q10) ?? 0}
                y={centerY - (bandHeight * band80.height) / 2}
                width={Math.max(0, (xScale(d.q90) ?? 0) - (xScale(d.q10) ?? 0))}
                height={bandHeight * band80.height}
                fill={band80.fill}
                opacity={isHovered ? band80.opacity * 1.3 : band80.opacity}
                rx={2}
              />

              {/* 50% band — narrowest, darkest */}
              <rect
                x={xScale(d.q25) ?? 0}
                y={centerY - (bandHeight * band50.height) / 2}
                width={Math.max(0, (xScale(d.q75) ?? 0) - (xScale(d.q25) ?? 0))}
                height={bandHeight * band50.height}
                fill={band50.fill}
                opacity={isHovered ? band50.opacity * 1.3 : band50.opacity}
                rx={2}
              />

              {/* Point estimate dot */}
              <circle
                cx={xScale(d.estimate) ?? 0}
                cy={centerY}
                r={isHovered ? dot.radius * 1.3 : dot.radius}
                fill={dot.fill}
                stroke={dot.stroke}
                strokeWidth={dot.strokeWidth}
              />

              {/* Invisible hit area */}
              <rect
                x={xScale(d.q025) ?? 0}
                y={yPos}
                width={Math.max(0, (xScale(d.q975) ?? 0) - (xScale(d.q025) ?? 0))}
                height={bandHeight}
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                  handleMouseMove(e, i, {
                    label: d.label,
                    estimate: d.estimate,
                    q025: d.q025, q10: d.q10, q25: d.q25,
                    q75: d.q75, q90: d.q90, q975: d.q975,
                  })
                }
                onMouseLeave={handleMouseLeave}
              />
            </AnimatedElement>
          );
        })}

        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'cartesian',
            innerWidth, innerHeight,
            resolveX: (v) => xScale(v as number) ?? null,
            resolveY: (v) => {
              if (typeof v === 'string') {
                const bandY = yScale(v);
                return bandY != null ? bandY + bandHeight / 2 : null;
              }
              return null;
            },
          };
          return (
            <AnnotationLayer
              annotations={annotations} resolver={resolver}
              animate={animate} editorActive={editorActive}
              selectedId={selectedAnnotationId} onSelect={onAnnotationSelect}
            />
          );
        })()}
      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />

      <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
            <div>Estimate: <strong>{data.estimate > 0 ? '+' : ''}{data.estimate}%</strong></div>
            <div style={{ fontSize: 11, color: tokens.colors.textMuted, marginTop: 4, borderTop: `1px solid ${tokens.colors.border}`, paddingTop: 4 }}>
              <div>95% CI: [{data.q025}%, {data.q975}%]</div>
              <div>80% CI: [{data.q10}%, {data.q90}%]</div>
              <div>50% CI: [{data.q25}%, {data.q75}%]</div>
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
