import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, MatrixFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData } from './GreeksHeatmapChart.data';
import type { DeltaCell } from './GreeksHeatmapChart.data';
import { createGreeksHeatmapStyles } from './GreeksHeatmapChart.styles';
import { createGreeksHeatmapChartMotion, cellVariants as __cellVariants_default, legendVariants as __legendVariants_default } from './GreeksHeatmapChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function GreeksHeatmapChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createGreeksHeatmapStyles,
    createMotion: createGreeksHeatmapChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const cellVariants = (motionResult?.cellVariants ?? __cellVariants_default) as typeof __cellVariants_default;
  const legendVariants = (motionResult?.legendVariants ?? __legendVariants_default) as typeof __legendVariants_default;

  const { deltaGrid: __data, strikes: resolvedStrikes, expirations: resolvedExpirations, atmStrike: resolvedAtmStrike } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ strike: number; expiration: string; delta: number }, string>();

  const { margin, colorRange, cellRadius, cellPadding, cellValueLabel, rowLabel, colLabel, atmHighlight, legendLabel } = mergedStyles;

  const legendHeight = 44;
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom - legendHeight;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const strikeLabels = resolvedStrikes.map(String);
  const atmCol = String(resolvedAtmStrike);

  const xScale = scaleBand<string>({
    domain: strikeLabels,
    range: [0, innerWidth],
    padding: 0.05,
  });

  const yScale = scaleBand<string>({
    domain: resolvedExpirations,
    range: [0, innerHeight],
    padding: 0.05,
  });

  // Diverging color scale: red (0) -> white (0.5) -> blue (1)
  const colorScaleLow = scaleLinear<string>({ domain: [0, 0.5], range: [colorRange[0], colorRange[1]] });
  const colorScaleHigh = scaleLinear<string>({ domain: [0.5, 1], range: [colorRange[1], colorRange[2]] });
  const getColor = (delta: number): string => {
    if (delta <= 0.5) return colorScaleLow(delta) as string;
    return colorScaleHigh(delta) as string;
  };

  const cellWidth = xScale.bandwidth() - cellPadding;
  const cellHeight = yScale.bandwidth() - cellPadding;

  const atmX = xScale(atmCol) ?? 0;

  // Legend gradient dimensions
  const legendBarWidth = Math.min(innerWidth, 200);
  const legendBarHeight = 10;
  const legendX = (innerWidth - legendBarWidth) / 2;
  const legendY = innerHeight + 28;

  return (
    <div style={{ position: 'relative' }}>
      <MatrixFrame
        width={width}
        height={height}
        margin={margin}
        rowScale={yScale}
        colScale={xScale}
        labelStyle={{
          fill: colLabel.fill,
          fontSize: colLabel.fontSize,
          fontFamily: colLabel.fontFamily,
          fontWeight: colLabel.fontWeight,
        }}
        rowLabelProps={(label) => ({
          fill: rowLabel.fill,
          fontSize: rowLabel.fontSize,
          fontFamily: rowLabel.fontFamily,
          fontWeight: rowLabel.fontWeight,
          children: label,
        })}
        colLabelProps={(label) => ({
          fill: label === atmCol ? atmHighlight.stroke : colLabel.fill,
          fontWeight: label === atmCol ? 700 : colLabel.fontWeight,
          dominantBaseline: 'hanging',
          children: label,
        })}
      >
        <defs>
          <linearGradient id={`greeks-legend-gradient-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={colorRange[0]} />
            <stop offset="50%" stopColor={colorRange[1]} />
            <stop offset="100%" stopColor={colorRange[2]} />
          </linearGradient>
        </defs>

        {/* ATM strike highlight column */}
        <rect
          x={atmX}
          y={0}
          width={xScale.bandwidth()}
          height={innerHeight}
          fill="none"
          stroke={atmHighlight.stroke}
          strokeWidth={atmHighlight.strokeWidth}
          strokeDasharray={atmHighlight.strokeDasharray}
          rx={2}
        />

        {/* Heatmap cells */}
        {__data.map((d) => {
          const x = (xScale(String(d.strike)) ?? 0) + cellPadding / 2;
          const y = (yScale(d.expiration) ?? 0) + cellPadding / 2;
          const fill = getColor(d.delta);
          const staggerIndex = d.expirationIndex * resolvedStrikes.length + d.strikeIndex;
          const cellKey = `${d.strike}-${d.expiration}`;
          const isHovered = hoveredKey === cellKey;
          // Use dark text on light cells, light text on dark cells
          const textFill = d.delta > 0.3 && d.delta < 0.7 ? cellValueLabel.fill : tokens.colors.surface;

          return (
            <AnimatedElement
              key={`cell-${uid}-${d.strikeIndex}-${d.expirationIndex}`}
              animate={animate}
              element="g"
              variants={cellVariants}
              custom={staggerIndex}
            >
              <rect
                x={x}
                y={y}
                width={Math.max(0, cellWidth)}
                height={Math.max(0, cellHeight)}
                rx={cellRadius}
                fill={fill}
                opacity={isHovered ? 1 : 0.9}
                style={{ cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                  handleMouseMove(e, cellKey, { strike: d.strike, expiration: d.expiration, delta: d.delta })
                }
                onMouseLeave={handleMouseLeave}
              />
              <text
                x={x + cellWidth / 2}
                y={y + cellHeight / 2}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={textFill}
                fontSize={cellValueLabel.fontSize}
                fontFamily={cellValueLabel.fontFamily}
                fontWeight={cellValueLabel.fontWeight}
                pointerEvents="none"
              >
                {d.delta.toFixed(2)}
              </text>
            </AnimatedElement>
          );
        })}

        {/* Color scale legend */}
        <AnimatedElement
          animate={animate}
          element="g"
          variants={legendVariants}
        >
          <rect
            x={legendX}
            y={legendY}
            width={legendBarWidth}
            height={legendBarHeight}
            rx={4}
            fill={`url(#greeks-legend-gradient-${uid})`}
          />
          <text x={legendX} y={legendY + legendBarHeight + 14} textAnchor="start" fill={legendLabel.fill} fontSize={legendLabel.fontSize} fontFamily={legendLabel.fontFamily}>
            0.0 (OTM)
          </text>
          <text x={legendX + legendBarWidth / 2} y={legendY + legendBarHeight + 14} textAnchor="middle" fill={legendLabel.fill} fontSize={legendLabel.fontSize} fontFamily={legendLabel.fontFamily}>
            0.5 (ATM)
          </text>
          <text x={legendX + legendBarWidth} y={legendY + legendBarHeight + 14} textAnchor="end" fill={legendLabel.fill} fontSize={legendLabel.fontSize} fontFamily={legendLabel.fontFamily}>
            1.0 (ITM)
          </text>
        </AnimatedElement>

        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'matrix',
            innerWidth,
            innerHeight,
            resolveX: (v) => {
              const bandX = xScale(String(v));
              return bandX != null ? bandX + xScale.bandwidth() / 2 : null;
            },
            resolveY: (v) => {
              const bandY = yScale(String(v));
              return bandY != null ? bandY + yScale.bandwidth() / 2 : null;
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
      </MatrixFrame>
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Strike: {data.strike} | {data.expiration}</div>
            <div>Delta: {data.delta.toFixed(2)}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
