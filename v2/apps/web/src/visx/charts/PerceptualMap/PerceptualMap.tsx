import React from 'react';
import { scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, CartesianFrame } from '@core/components';
import {
  axisLabels,
  getBrand,
  getX,
  getY,
  resolveData,
} from './PerceptualMap.data';
import type { PerceptualMapDatum } from './PerceptualMap.data';
import { createPerceptualMapStyles } from './PerceptualMap.styles';
import { createPerceptualMapMotion, crosshairVariants as __crosshairVariants_default, dotVariants as __dotVariants_default, labelVariants as __labelVariants_default, endpointLabelVariants as __endpointLabelVariants_default } from './PerceptualMap.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface PerceptualMapTooltipData {
  brand: string;
  x: number;
  y: number;
}

export function PerceptualMap({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createPerceptualMapStyles,
    createMotion: createPerceptualMapMotion,
    styleOverrides,
    motionOverrides,
  });

  const crosshairVariants = (motionResult?.crosshairVariants ?? __crosshairVariants_default) as typeof __crosshairVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;
  const endpointLabelVariants = (motionResult?.endpointLabelVariants ?? __endpointLabelVariants_default) as typeof __endpointLabelVariants_default;
  const { margin, axis, dot, crosshair, brandLabel, endpointLabel } = mergedStyles;

  const { perceptualMapData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<PerceptualMapTooltipData>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({
    domain: [-5, 5],
    range: [0, innerWidth],
  });

  const yScale = scaleLinear({
    domain: [-5, 5],
    range: [innerHeight, 0],
  });

  // Origin coordinates in pixel space
  const originX = xScale(0) ?? 0;
  const originY = yScale(0) ?? 0;

  const endpointPadding = 6;

  return (
    <div style={{ position: 'relative' }}>
      <CartesianFrame
        width={width}
        height={height}
        margin={margin}
        xScale={xScale}
        yScale={yScale}
        axis={axis}
        grid={{ stroke: 'transparent', strokeOpacity: 0, strokeDasharray: '' }}
        baseline={false}
        useSmartAxis={false}
        hideAxisLine
        hideTicks
      >
          {/* Horizontal crosshair line (x-axis through origin) */}
          <AnimatedElement
            animate={animate}
            element="line"
            x1={0}
            y1={originY}
            x2={innerWidth}
            y2={originY}
            stroke={crosshair.stroke}
            strokeWidth={crosshair.strokeWidth}
            strokeDasharray={crosshair.strokeDasharray}
            variants={crosshairVariants}
          />

          {/* Vertical crosshair line (y-axis through origin) */}
          <AnimatedElement
            animate={animate}
            element="line"
            x1={originX}
            y1={0}
            x2={originX}
            y2={innerHeight}
            stroke={crosshair.stroke}
            strokeWidth={crosshair.strokeWidth}
            strokeDasharray={crosshair.strokeDasharray}
            variants={crosshairVariants}
          />

          {/* Axis endpoint labels */}
          {/* xLow - left side */}
          <AnimatedElement
            animate={animate}
            element="text"
            x={endpointPadding}
            y={originY - 10}
            fill={endpointLabel.fill}
            fontSize={endpointLabel.fontSize}
            fontFamily={endpointLabel.fontFamily}
            fontWeight={endpointLabel.fontWeight}
            textAnchor="start"
            variants={endpointLabelVariants}
          >
            {axisLabels.xLow}
          </AnimatedElement>

          {/* xHigh - right side */}
          <AnimatedElement
            animate={animate}
            element="text"
            x={innerWidth - endpointPadding}
            y={originY - 10}
            fill={endpointLabel.fill}
            fontSize={endpointLabel.fontSize}
            fontFamily={endpointLabel.fontFamily}
            fontWeight={endpointLabel.fontWeight}
            textAnchor="end"
            variants={endpointLabelVariants}
          >
            {axisLabels.xHigh}
          </AnimatedElement>

          {/* yLow - bottom */}
          <AnimatedElement
            animate={animate}
            element="text"
            x={originX + 10}
            y={innerHeight - endpointPadding}
            fill={endpointLabel.fill}
            fontSize={endpointLabel.fontSize}
            fontFamily={endpointLabel.fontFamily}
            fontWeight={endpointLabel.fontWeight}
            textAnchor="start"
            variants={endpointLabelVariants}
          >
            {axisLabels.yLow}
          </AnimatedElement>

          {/* yHigh - top */}
          <AnimatedElement
            animate={animate}
            element="text"
            x={originX + 10}
            y={endpointPadding + 12}
            fill={endpointLabel.fill}
            fontSize={endpointLabel.fontSize}
            fontFamily={endpointLabel.fontFamily}
            fontWeight={endpointLabel.fontWeight}
            textAnchor="start"
            variants={endpointLabelVariants}
          >
            {axisLabels.yHigh}
          </AnimatedElement>

          {/* Brand dots */}
          {__data.map((d, i) => {
            const cx = xScale(getX(d)) ?? 0;
            const cy = yScale(getY(d)) ?? 0;
            const isHovered = hoveredIndex === i;

            return (
              <AnimatedElement
                key={`dot-${uid}-${i}`}
                animate={animate}
                element="circle"
                cx={cx}
                cy={cy}
                r={dot.r}
                fill={dot.fill}
                stroke={isHovered ? dot.hoverStroke : dot.stroke}
                strokeWidth={isHovered ? dot.hoverStrokeWidth : dot.strokeWidth}
                variants={dotVariants}
                custom={i}
                style={{
                  cursor: 'pointer',
                  filter: isHovered
                    ? tokens.shadows.dropShadow
                    : 'none',
                }}
                onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                  handleMouseMove(e, i, { brand: getBrand(d), x: getX(d), y: getY(d) })
                }
                onMouseLeave={handleMouseLeave}
              />
            );
          })}

          {/* Brand name labels */}
          {__data.map((d, i) => {
            const cx = xScale(getX(d)) ?? 0;
            const cy = yScale(getY(d)) ?? 0;

            return (
              <AnimatedElement
                key={`label-${uid}-${i}`}
                animate={animate}
                element="text"
                x={cx + brandLabel.offsetX}
                y={cy + brandLabel.offsetY}
                fill={brandLabel.fill}
                fontSize={brandLabel.fontSize}
                fontFamily={brandLabel.fontFamily}
                fontWeight={brandLabel.fontWeight}
                textAnchor="start"
                pointerEvents="none"
                variants={labelVariants}
                custom={i}
              >
                {getBrand(d)}
              </AnimatedElement>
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
      </CartesianFrame>

      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.brand}</div>
            <div>
              <strong>{axisLabels.xLow}/{axisLabels.xHigh}:</strong>{' '}
              {data.x}
            </div>
            <div>
              <strong>{axisLabels.yLow}/{axisLabels.yHigh}:</strong>{' '}
              {data.y}
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
