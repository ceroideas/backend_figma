import React from 'react';
import { scaleLinear, scaleBand } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getStudy, getEffect, getCILower, getCIUpper, getWeight, resolveData } from './ForestPlot.data';
import type { ForestDatum } from './ForestPlot.data';
import { createForestStyles } from './ForestPlot.styles';
import { createForestPlotMotion, ciLineVariants as __ciLineVariants_default, squareVariants as __squareVariants_default, diamondVariants as __diamondVariants_default, nullLineVariants as __nullLineVariants_default } from './ForestPlot.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function ForestPlot({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createForestStyles,
    createMotion: createForestPlotMotion,
    styleOverrides,
    motionOverrides,
  });
  const ciLineVariants = (motionResult?.ciLineVariants ?? __ciLineVariants_default) as typeof __ciLineVariants_default;
  const squareVariants = (motionResult?.squareVariants ?? __squareVariants_default) as typeof __squareVariants_default;
  const diamondVariants = (motionResult?.diamondVariants ?? __diamondVariants_default) as typeof __diamondVariants_default;
  const nullLineVariants = (motionResult?.nullLineVariants ?? __nullLineVariants_default) as typeof __nullLineVariants_default;

  const { forestData: __data, overallEffect, overallCILower, overallCIUpper, xDomain, yDomain, maxWeight } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ study: string; effect: number; ciLower: number; ciUpper: number; weight: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({
    domain: xDomain,
    range: [0, innerWidth],
    nice: true,
  });

  const yScale = scaleBand({
    domain: yDomain,
    range: [0, innerHeight],
    padding: 0.25,
  });

  const bandwidth = yScale.bandwidth();
  const nullX = xScale(0) ?? 0;

  const sizeScale = (w: number) => {
    const { squareMinSize, squareMaxSize } = mergedStyles;
    return squareMinSize + (w / maxWeight) * (squareMaxSize - squareMinSize);
  };

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width} height={height} margin={margin}
        xScale={xScale} yScale={yScale}
        axis={axis} grid={{ stroke: 'transparent', strokeOpacity: 0, strokeDasharray: '' }}
        useSmartAxis
        numTicksX={Math.max(3, Math.floor(innerWidth / 80))}
        onLabelTooltip={onLabelTooltip}
      >
          {/* Null effect vertical reference line */}
          <AnimatedElement
            animate={animate}
            element="line"
            x1={nullX} y1={0} x2={nullX} y2={innerHeight}
            stroke={mergedStyles.nullLineColor}
            strokeWidth={mergedStyles.nullLineWidth}
            strokeDasharray={mergedStyles.nullLineDash}
            variants={nullLineVariants}
          />

          {/* Individual studies */}
          {__data.map((d, i) => {
            const study = getStudy(d);
            const effect = getEffect(d);
            const ciLower = getCILower(d);
            const ciUpper = getCIUpper(d);
            const weight = getWeight(d);
            const y = (yScale(study) ?? 0) + bandwidth / 2;
            const x1 = xScale(ciLower) ?? 0;
            const x2 = xScale(ciUpper) ?? 0;
            const ex = xScale(effect) ?? 0;
            const size = sizeScale(weight);
            const isHovered = hoveredIndex === i;

            return (
              <g key={`study-${uid}-${i}`}>
                {/* Study label */}
                <text
                  x={-8}
                  y={y}
                  dy="0.35em"
                  fontSize={mergedStyles.labelFontSize}
                  fontFamily={mergedStyles.labelFontFamily}
                  fill={mergedStyles.labelColor}
                  textAnchor="end"
                >{study}</text>

                {/* CI line */}
                <AnimatedElement
                  animate={animate}
                  element="line"
                  x1={x1} y1={y} x2={x2} y2={y}
                  stroke={mergedStyles.ciLineColor}
                  strokeWidth={mergedStyles.ciLineWidth}
                  variants={ciLineVariants}
                  custom={i}
                />

                {/* CI end caps */}
                <line x1={x1} y1={y - 4} x2={x1} y2={y + 4}
                  stroke={mergedStyles.ciLineColor}
                  strokeWidth={mergedStyles.ciLineWidth}
                />
                <line x1={x2} y1={y - 4} x2={x2} y2={y + 4}
                  stroke={mergedStyles.ciLineColor}
                  strokeWidth={mergedStyles.ciLineWidth}
                />

                {/* Point estimate square — hoverable for tooltip */}
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={ex - size / 2}
                  y={y - size / 2}
                  width={size}
                  height={size}
                  fill={isHovered ? mergedStyles.diamondFill : mergedStyles.squareFill}
                  variants={squareVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, { study, effect, ciLower, ciUpper, weight })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
              </g>
            );
          })}

          {/* Overall diamond */}
          {(() => {
            const y = (yScale('Overall') ?? 0) + bandwidth / 2;
            const leftX = xScale(overallCILower) ?? 0;
            const rightX = xScale(overallCIUpper) ?? 0;
            const centerX = xScale(overallEffect) ?? 0;
            const halfHeight = bandwidth * 0.35;
            const diamondPath = `M${leftX},${y} L${centerX},${y - halfHeight} L${rightX},${y} L${centerX},${y + halfHeight} Z`;

            return (
              <g>
                {/* Overall label */}
                <text
                  x={-8}
                  y={y}
                  dy="0.35em"
                  fontSize={mergedStyles.labelFontSize}
                  fontFamily={mergedStyles.labelFontFamily}
                  fill={mergedStyles.labelColor}
                  textAnchor="end"
                  fontWeight={700}
                >Overall</text>

                {/* Separator line */}
                <line
                  x1={0}
                  y1={(yScale('Overall') ?? 0) - 2}
                  x2={innerWidth}
                  y2={(yScale('Overall') ?? 0) - 2}
                  stroke={mergedStyles.nullLineColor}
                  strokeWidth={0.5}
                />

                <AnimatedElement
                  animate={animate}
                  element="path"
                  d={diamondPath}
                  fill={mergedStyles.diamondFill}
                  stroke={mergedStyles.diamondStroke}
                  strokeWidth={mergedStyles.diamondStrokeWidth}
                  variants={diamondVariants}
                />
              </g>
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
                return null;
              },
              resolveY: (v) => {
                if (typeof v === 'string') {
                  const pos = yScale(v);
                  return pos != null ? pos + bandwidth / 2 : null;
                }
                if (typeof v === 'number') return v;
                return null;
              },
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.study}</div>
            <div>Effect: {data.effect.toFixed(3)}</div>
            <div>CI: [{data.ciLower.toFixed(3)}, {data.ciUpper.toFixed(3)}]</div>
            <div>Weight: {data.weight.toFixed(1)}%</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
