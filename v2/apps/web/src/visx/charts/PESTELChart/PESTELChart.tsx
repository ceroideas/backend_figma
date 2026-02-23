import React from 'react';
import { scaleLinear, scaleBand } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import {
  getCategory,
  getScore,
  getSubFactors,
  getRiskRating,
  resolveData,
} from './PESTELChart.data';
import { createPESTELStyles, impactColor } from './PESTELChart.styles';
import { createPESTELChartMotion, barVariants as __barVariants_default } from './PESTELChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface PESTELTooltipData {
  category: string;
  score: number;
  rating: string;
  subFactors: string[];
}

export function PESTELChart({
  width,
  height,
  animate = true,
  annotations, editorActive, selectedAnnotationId, onAnnotationSelect,
  styleOverrides, motionOverrides,
  externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createPESTELStyles,
    createMotion: createPESTELChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;

  const { pestelData: __data, categories } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const {
    margin,
    grid,
    bar,
    scoreLabel,
    ratingColors,
  } = mergedStyles;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<PESTELTooltipData>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear<number>({
    domain: [0, 10],
    range: [0, innerWidth],
  });

  const yScale = scaleBand<string>({
    domain: categories,
    range: [0, innerHeight],
    padding: 0.3,
  });

  const barHeight = Math.min(bar.height, yScale.bandwidth());

  return (
    <div style={{ position: 'relative' }}>
      <CartesianFrame
        width={width}
        height={height}
        margin={margin}
        xScale={xScale}
        yScale={yScale}
        axis={mergedStyles.axis}
        grid={grid}
        useSmartAxis
        showGridColumns
        numTicksX={5}
        tickFormatX={((v: unknown) => `${v}`) as (v: unknown) => string}
        xAxisTitle={'Impact Score \u2192'}
      >
          {/* Bars */}
          {__data.map((d, i) => {
            const y = (yScale(getCategory(d)) ?? 0) + (yScale.bandwidth() - barHeight) / 2;
            const barW = xScale(getScore(d)) ?? 0;
            const color = impactColor(getScore(d), tokens);
            const isHovered = hoveredIndex === i;

            return (
              <g key={`bar-${uid}-${i}`}>
                {/* Bar */}
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={0}
                  y={y}
                  width={barW}
                  height={barHeight}
                  fill={color}
                  opacity={isHovered ? 1 : bar.opacity}
                  rx={bar.radius}
                  variants={barVariants}
                  custom={i}
                  style={{ cursor: 'pointer', transformOrigin: `0px ${y + barHeight / 2}px` }}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, {
                      category: getCategory(d),
                      score: getScore(d),
                      rating: getRiskRating(getScore(d)),
                      subFactors: getSubFactors(d),
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Score outside bar */}
                <text
                  x={barW + 6}
                  y={y + barHeight / 2}
                  textAnchor="start"
                  dominantBaseline="middle"
                  fontSize={scoreLabel.fontSize}
                  fontFamily={scoreLabel.fontFamily}
                  fill={tokens.colors.textPrimary}
                  fontWeight={scoreLabel.fontWeight}
                  style={{ pointerEvents: 'none' }}
                >
                  {getScore(d)}
                </text>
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
                if (typeof v === 'string') {
                  const bandY = yScale(v);
                  return bandY != null ? bandY + yScale.bandwidth() / 2 : null;
                }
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
            <div style={{ fontWeight: 600, marginBottom: 2 }}>{data.category}</div>
            <div>
              <strong>Impact Score:</strong> {data.score}/10
            </div>
            <div>
              <strong>Risk Rating:</strong>{' '}
              <span style={{ color: ratingColors[data.rating as keyof typeof ratingColors] }}>
                {data.rating}
              </span>
            </div>
            <div style={{ marginTop: 4, fontSize: 11, color: tokens.colors.textMuted }}>
              {data.subFactors.join(' \u2022 ')}
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
