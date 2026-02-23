import React from 'react';
import { scaleLinear, scaleSqrt } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { resolveData, getPrice, getQuality, getShare, getName } from './CompetitivePositioningChart.data';
import type { CompetitorDatum } from './CompetitivePositioningChart.data';
import { createCompetitivePosStyles } from './CompetitivePositioningChart.styles';
import { createCompetitivePositioningChartMotion, axisVariants as __axisVariants_default, bubbleVariants as __bubbleVariants_default, labelVariants as __labelVariants_default, quadrantLabelVariants as __quadrantLabelVariants_default } from './CompetitivePositioningChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function CompetitivePositioningChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createCompetitivePosStyles,
    createMotion: createCompetitivePositioningChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const axisVariants = (motionResult?.axisVariants ?? __axisVariants_default) as typeof __axisVariants_default;
  const bubbleVariants = (motionResult?.bubbleVariants ?? __bubbleVariants_default) as typeof __bubbleVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;
  const quadrantLabelVariants = (motionResult?.quadrantLabelVariants ?? __quadrantLabelVariants_default) as typeof __quadrantLabelVariants_default;

  const { competitorData: __data, quadrantLabels, priceDomain, qualityDomain, shareDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, bubble, nameLabel, quadrantLabel, crosshair } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<CompetitorDatum>();

  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({ domain: priceDomain, range: [0, innerWidth], nice: true });
  const yScale = scaleLinear({ domain: qualityDomain, range: [innerHeight, 0], nice: true });
  const sizeScale = scaleSqrt({ domain: shareDomain, range: [bubble.minRadius, bubble.maxRadius] });

  // Midpoints for quadrant crosshairs
  const midX = xScale(5.5) ?? innerWidth / 2;
  const midY = yScale(5.5) ?? innerHeight / 2;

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
        showGridColumns
        onLabelTooltip={onLabelTooltip}
      >
          {/* Quadrant crosshair lines */}
          <AnimatedElement
            animate={animate}
            element="line"
            x1={midX} y1={0} x2={midX} y2={innerHeight}
            stroke={crosshair.stroke}
            strokeWidth={crosshair.strokeWidth}
            strokeDasharray={crosshair.strokeDasharray}
            variants={axisVariants}
            style={{ opacity: crosshair.opacity }}
          />
          <AnimatedElement
            animate={animate}
            element="line"
            x1={0} y1={midY} x2={innerWidth} y2={midY}
            stroke={crosshair.stroke}
            strokeWidth={crosshair.strokeWidth}
            strokeDasharray={crosshair.strokeDasharray}
            variants={axisVariants}
            style={{ opacity: crosshair.opacity }}
          />

          {/* Quadrant labels */}
          {quadrantLabels.map((ql, i) => {
            const qx = ql.x * innerWidth;
            const qy = ql.y * innerHeight;
            return (
              <AnimatedElement
                key={`ql-${uid}-${i}`}
                animate={animate}
                element="text"
                x={qx}
                y={qy}
                textAnchor="middle"
                fill={quadrantLabel.fill}
                fontSize={quadrantLabel.fontSize}
                fontFamily={quadrantLabel.fontFamily}
                fontWeight={quadrantLabel.fontWeight}
                variants={quadrantLabelVariants}
                custom={i}
                style={{ opacity: quadrantLabel.opacity }}
              >
                {ql.label}
              </AnimatedElement>
            );
          })}

          {/* Competitor bubbles */}
          {__data.map((d, i) => {
            const cx = xScale(getPrice(d)) ?? 0;
            const cy = yScale(getQuality(d)) ?? 0;
            const r = sizeScale(getShare(d)) ?? bubble.minRadius;
            const isOwn = d.isOwn;
            const fillColor = isOwn ? bubble.ownFill : bubble.competitorFill;
            const strokeColor = isOwn ? bubble.ownStroke : bubble.competitorStroke;
            const sw = isOwn ? bubble.ownStrokeWidth : bubble.strokeWidth;

            return (
              <g key={`bubble-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="circle"
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={fillColor}
                  fillOpacity={bubble.fillOpacity}
                  stroke={strokeColor}
                  strokeWidth={sw}
                  variants={bubbleVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, i, d)
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
                {/* Name label */}
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={cx}
                  y={cy - r - 6}
                  textAnchor="middle"
                  fill={nameLabel.fill}
                  fontSize={nameLabel.fontSize}
                  fontFamily={nameLabel.fontFamily}
                  fontWeight={isOwn ? 700 : nameLabel.fontWeight}
                  variants={labelVariants}
                  custom={i}
                >
                  {getName(d)}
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

      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{getName(data)}</div>
            <div>Price: {getPrice(data).toFixed(1)}</div>
            <div>Quality: {getQuality(data).toFixed(1)}</div>
            <div>Market Share: {getShare(data)}%</div>
            {data.isOwn && <div style={{ fontStyle: 'italic', marginTop: 2 }}>Your company</div>}
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
