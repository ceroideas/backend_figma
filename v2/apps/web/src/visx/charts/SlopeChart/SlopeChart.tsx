import React from 'react';
import { scaleLinear } from '@visx/scale';
import { Text } from '@visx/text';
import { getCompany, getScore2023, getScore2024, getChange, resolveData } from './SlopeChart.data';
import type { SlopeDatum } from './SlopeChart.data';
import { createSlopeStyles } from './SlopeChart.styles';
import { createSlopeChartMotion, lineVariants as __lineVariants_default, lineTransition as __lineTransition_default, dotVariants as __dotVariants_default } from './SlopeChart.motion';
import type { Variants, Transition } from 'framer-motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';

interface TooltipDatum {
  company: string;
  score2023: number;
  score2024: number;
  change: number;
}

export function SlopeChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createSlopeStyles,
    createMotion: createSlopeChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const lineVariants = (motionResult?.lineVariants as Variants) ?? __lineVariants_default;
  const lineTransition = (motionResult?.lineTransition as (index: number) => Transition) ?? __lineTransition_default;
  const dotVariants = (motionResult?.dotVariants as Variants) ?? __dotVariants_default;
  const { slopeData: __data, scoreDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } = useChartTooltip<TooltipDatum, number>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const yScale = scaleLinear({
    domain: scoreDomain,
    range: [innerHeight, 0],
  });

  const xScale = scaleLinear({
    domain: [0, 1],
    range: [0, innerWidth],
  });

  const leftX = 0;
  const rightX = innerWidth;

  const getLineColor = (d: SlopeDatum) => {
    const change = getChange(d);
    if (change > 0) return mergedStyles.improved.color;
    if (change < 0) return mergedStyles.declined.color;
    return mergedStyles.neutral.color;
  };

  const handleLineHover = (event: React.MouseEvent | React.TouchEvent, index: number, d: SlopeDatum) => {
    const change = getChange(d);
    handleMouseMove(event, index, {
      company: getCompany(d),
      score2023: getScore2023(d),
      score2024: getScore2024(d),
      change,
    });
  };

  return (
    <div style={{ position: 'relative' }}>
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
        numTicksY={0}
        baseline={false}
      >
          {/* Year labels */}
          <text
            x={leftX}
            y={-8}
            textAnchor="middle"
            fontSize={mergedStyles.yearLabel.fontSize}
            fontFamily={mergedStyles.yearLabel.fontFamily}
            fill={mergedStyles.yearLabel.color}
            fontWeight={mergedStyles.yearLabel.fontWeight}
          >
            2023
          </text>
          <text
            x={rightX}
            y={-8}
            textAnchor="middle"
            fontSize={mergedStyles.yearLabel.fontSize}
            fontFamily={mergedStyles.yearLabel.fontFamily}
            fill={mergedStyles.yearLabel.color}
            fontWeight={mergedStyles.yearLabel.fontWeight}
          >
            2024
          </text>

          {/* Slope lines */}
          {__data.map((d, index) => {
            const y1 = yScale(getScore2023(d));
            const y2 = yScale(getScore2024(d));
            const color = getLineColor(d);

            return (
              <g key={`slope-${getCompany(d)}`}>
                <AnimatedElement
                  animate={animate}
                  element="line"
                  x1={leftX}
                  y1={y1}
                  x2={rightX}
                  y2={y2}
                  stroke={color}
                  strokeWidth={mergedStyles.lineWidth}
                  fill="none"
                  variants={lineVariants}
                  transition={lineTransition(index)}
                  onMouseEnter={(e: React.MouseEvent) => handleLineHover(e, index, d)}
                  onMouseMove={(e: React.MouseEvent) => handleLineHover(e, index, d)}
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />

                {/* Dots at both ends */}
                <AnimatedElement
                  animate={animate}
                  element="circle"
                  cx={leftX}
                  cy={y1}
                  r={mergedStyles.dotRadius}
                  fill={color}
                  variants={dotVariants}
                  custom={index * 2}
                />
                <AnimatedElement
                  animate={animate}
                  element="circle"
                  cx={rightX}
                  cy={y2}
                  r={mergedStyles.dotRadius}
                  fill={color}
                  variants={dotVariants}
                  custom={index * 2 + 1}
                />

                {/* Company labels */}
                <Text
                  x={leftX - 8}
                  y={y1}
                  textAnchor="end"
                  verticalAnchor="middle"
                  fontSize={mergedStyles.label.fontSize}
                  fontFamily={mergedStyles.label.fontFamily}
                  fill={mergedStyles.label.color}
                >
                  {getCompany(d)}
                </Text>
                <Text
                  x={rightX + 8}
                  y={y2}
                  textAnchor="start"
                  verticalAnchor="middle"
                  fontSize={mergedStyles.label.fontSize}
                  fontFamily={mergedStyles.label.fontFamily}
                  fill={mergedStyles.label.color}
                >
                  {getCompany(d)}
                </Text>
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
                const numVal = typeof v === 'string' ? parseFloat(v) : v;
                if (numVal === 0) return leftX;
                if (numVal === 1) return rightX;
                return leftX + numVal * (rightX - leftX);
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

      {/* Tooltip */}
      <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              {data.company}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
              <span>2023:</span>
              <strong>{data.score2023}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
              <span>2024:</span>
              <strong>{data.score2024}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginTop: 4, paddingTop: 4, borderTop: `1px solid ${tokens.colors.border}` }}>
              <span>Change:</span>
              <strong
                style={{
                  color:
                    data.change > 0
                      ? mergedStyles.improved.color
                      : data.change < 0
                      ? mergedStyles.declined.color
                      : mergedStyles.neutral.color,
                }}
              >
                {data.change > 0 ? '+' : ''}{data.change}
              </strong>
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
