import React from 'react';
import { scaleLinear, scaleSqrt } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import {
  getUnit,
  getShare,
  getGrowth,
  getRevenue,
  getQuadrant,
  shareThreshold,
  growthThreshold,
  resolveData,
} from './BCGMatrix.data';
import type { BCGDatum, Quadrant } from './BCGMatrix.data';
import { createBcgStyles } from './BCGMatrix.styles';
import { createBCGMatrixMotion, quadrantVariants as __quadrantVariants_default, bubbleVariants as __bubbleVariants_default, labelVariants as __labelVariants_default } from './BCGMatrix.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface BCGTooltipData {
  unit: string;
  marketShare: number;
  growthRate: number;
  revenue: number;
  quadrant: Quadrant;
}

const quadrantLabelMap: Record<Quadrant, string> = {
  stars: 'Stars',
  cashCows: 'Cash Cows',
  questionMarks: 'Question Marks',
  dogs: 'Dogs',
};

export function BCGMatrix({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createBcgStyles,
    createMotion: createBCGMatrixMotion,
    styleOverrides,
    motionOverrides,
  });
  const quadrantVariants = (motionResult?.quadrantVariants ?? __quadrantVariants_default) as typeof __quadrantVariants_default;
  const bubbleVariants = (motionResult?.bubbleVariants ?? __bubbleVariants_default) as typeof __bubbleVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const { bcgData: __data, shareDomain, growthDomain, revenueDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, quadrants, bubble, quadrantLabel, unitLabel, midline } = mergedStyles;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<BCGTooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // X-axis: Relative Market Share (reversed: high on left)
  const xScale = scaleLinear({
    domain: [shareDomain[1], shareDomain[0]],
    range: [0, innerWidth],
    nice: true,
  });

  // Y-axis: Market Growth Rate (%)
  const yScale = scaleLinear({
    domain: growthDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  // Bubble size by revenue
  const sizeScale = scaleSqrt({
    domain: revenueDomain,
    range: [bubble.minRadius, bubble.maxRadius],
  });

  // Quadrant pixel positions
  const thresholdX = xScale(shareThreshold) ?? 0;
  const thresholdY = yScale(growthThreshold) ?? 0;

  // Quadrant rects: [x, y, width, height, quadrantKey]
  const quadrantRects: {
    key: Quadrant;
    x: number;
    y: number;
    w: number;
    h: number;
    labelX: number;
    labelY: number;
  }[] = [
    {
      key: 'stars',
      x: 0,
      y: 0,
      w: thresholdX,
      h: thresholdY,
      labelX: 12,
      labelY: 20,
    },
    {
      key: 'questionMarks',
      x: thresholdX,
      y: 0,
      w: innerWidth - thresholdX,
      h: thresholdY,
      labelX: innerWidth - 12,
      labelY: 20,
    },
    {
      key: 'cashCows',
      x: 0,
      y: thresholdY,
      w: thresholdX,
      h: innerHeight - thresholdY,
      labelX: 12,
      labelY: innerHeight - 12,
    },
    {
      key: 'dogs',
      x: thresholdX,
      y: thresholdY,
      w: innerWidth - thresholdX,
      h: innerHeight - thresholdY,
      labelX: innerWidth - 12,
      labelY: innerHeight - 12,
    },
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
        grid={grid}
        useSmartAxis
        numTicksX={5}
        tickFormatX={((v: unknown) => `${Number(v).toFixed(1)}x`) as (v: unknown) => string}
        tickFormatY={((v: unknown) => `${v}%`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
          {/* Quadrant background fills */}
          {quadrantRects.map((qr, i) => {
            const qStyle = quadrants[qr.key];
            return (
              <AnimatedElement
                key={`qr-${uid}-${qr.key}`}
                animate={animate}
                element="rect"
                x={qr.x}
                y={qr.y}
                width={qr.w}
                height={qr.h}
                fill={qStyle.fill}
                fillOpacity={qStyle.fillOpacity}
                variants={quadrantVariants}
                custom={i}
              />
            );
          })}

          {/* Quadrant labels */}
          {quadrantRects.map((qr) => {
            const isRight = qr.labelX > innerWidth / 2;
            return (
              <text
                key={`ql-${uid}-${qr.key}`}
                x={qr.labelX}
                y={qr.labelY}
                textAnchor={isRight ? 'end' : 'start'}
                fontSize={quadrantLabel.fontSize}
                fontFamily={quadrantLabel.fontFamily}
                fill={quadrantLabel.fill}
                fontWeight={quadrantLabel.fontWeight}
                style={{ pointerEvents: 'none' }}
              >
                {quadrants[qr.key].label}
              </text>
            );
          })}

          {/* Threshold midlines */}
          <line
            x1={thresholdX}
            y1={0}
            x2={thresholdX}
            y2={innerHeight}
            stroke={midline.stroke}
            strokeWidth={midline.strokeWidth}
            strokeDasharray={midline.strokeDasharray}
            opacity={midline.opacity}
          />
          <line
            x1={0}
            y1={thresholdY}
            x2={innerWidth}
            y2={thresholdY}
            stroke={midline.stroke}
            strokeWidth={midline.strokeWidth}
            strokeDasharray={midline.strokeDasharray}
            opacity={midline.opacity}
          />

          {/* Bubbles */}
          {__data.map((d, i) => {
            const cx = xScale(getShare(d)) ?? 0;
            const cy = yScale(getGrowth(d)) ?? 0;
            const r = sizeScale(getRevenue(d)) ?? bubble.minRadius;
            const quadrant = getQuadrant(d);
            const fillColor = quadrants[quadrant].fill;
            const isHovered = hoveredIndex === i;

            return (
              <g key={`bubble-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="circle"
                  cx={cx}
                  cy={cy}
                  r={isHovered ? r + 2 : r}
                  fill={fillColor}
                  fillOpacity={bubble.opacity}
                  stroke={bubble.stroke}
                  strokeWidth={bubble.strokeWidth}
                  variants={bubbleVariants}
                  custom={i}
                  style={{ cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, i, {
                      unit: getUnit(d),
                      marketShare: getShare(d),
                      growthRate: getGrowth(d),
                      revenue: getRevenue(d),
                      quadrant: getQuadrant(d),
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Unit label */}
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={cx}
                  y={cy}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={unitLabel.fontSize}
                  fontFamily={unitLabel.fontFamily}
                  fill={unitLabel.fill}
                  style={{ pointerEvents: 'none' }}
                  variants={labelVariants}
                  custom={i}
                >
                  {getUnit(d)}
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
              resolveX: (v) => {
                if (typeof v === 'number') return xScale(v) ?? null;
                return null;
              },
              resolveY: (v) => {
                if (typeof v === 'number') return yScale(v) ?? null;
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

          {/* Axis titles */}
          <text
            x={innerWidth / 2}
            y={innerHeight + 38}
            textAnchor="middle"
            fontSize={12}
            fontFamily={axis.tickLabelFontFamily}
            fill={axis.tickLabelColor}
            fontWeight={600}
          >
            Relative Market Share
          </text>
          <text
            x={-innerHeight / 2}
            y={-margin.left + 14}
            textAnchor="middle"
            fontSize={12}
            fontFamily={axis.tickLabelFontFamily}
            fill={axis.tickLabelColor}
            fontWeight={600}
            transform="rotate(-90)"
          >
            Market Growth Rate (%)
          </text>
      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              {data.unit}
            </div>
            <div>
              <strong>Market Share:</strong> {data.marketShare.toFixed(1)}x
            </div>
            <div>
              <strong>Growth Rate:</strong> {data.growthRate}%
            </div>
            <div>
              <strong>Revenue:</strong> ${data.revenue}M
            </div>
            <div style={{ marginTop: 4, color: tokens.colors.textMuted, fontSize: 11 }}>
              {quadrantLabelMap[data.quadrant]}
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
