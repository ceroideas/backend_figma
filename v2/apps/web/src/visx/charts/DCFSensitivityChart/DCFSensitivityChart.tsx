import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, MatrixFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { waccRates, growthRates, resolveData } from './DCFSensitivityChart.data';
import type { DCFCellDatum } from './DCFSensitivityChart.data';
import { createDCFSensitivityStyles } from './DCFSensitivityChart.styles';
import { createDCFSensitivityChartMotion, cellVariants as __cellVariants_default, textVariants as __textVariants_default } from './DCFSensitivityChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function DCFSensitivityChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createDCFSensitivityStyles,
    createMotion: createDCFSensitivityChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const cellVariants = (motionResult?.cellVariants ?? __cellVariants_default) as typeof __cellVariants_default;
  const textVariants = (motionResult?.textVariants ?? __textVariants_default) as typeof __textVariants_default;

  const { dcfData: __data, maxValue, minValue } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ wacc: string; growthRate: string; value: number; isBaseCase: boolean }, string>();

  const { margin, colorRange, cellRadius, cellPadding, baseCaseBorder, cellValue, headerLabel, axisTitle } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand<string>({
    domain: waccRates,
    range: [0, innerWidth],
    padding: 0.08,
  });

  const yScale = scaleBand<string>({
    domain: growthRates,
    range: [0, innerHeight],
    padding: 0.08,
  });

  const colorScale = scaleLinear<string>({
    domain: [minValue, maxValue],
    range: colorRange,
  });

  const cellWidth = xScale.bandwidth();
  const cellHeight = yScale.bandwidth();

  // Compute stagger index from center outward
  function centerDistance(waccIdx: number, growthIdx: number): number {
    return Math.abs(waccIdx - 2) + Math.abs(growthIdx - 2);
  }

  // Determine text color: white for dark cells, dark for light cells
  function getTextColor(value: number): string {
    const ratio = (value - minValue) / (maxValue - minValue);
    return ratio > 0.55 ? tokens.colors.surface : tokens.colors.textPrimary;
  }

  return (
    <div style={{ position: 'relative' }}>
      <MatrixFrame
        width={width}
        height={height}
        margin={margin}
        rowScale={yScale}
        colScale={xScale}
        colLabelPosition="top"
        colTitle="WACC"
        rowTitle="Terminal Growth"
        colTitleOffset={-28}
        rowTitleOffset={-40}
        labelStyle={{
          fill: headerLabel.fill,
          fontSize: headerLabel.fontSize,
          fontFamily: headerLabel.fontFamily,
          fontWeight: headerLabel.fontWeight,
        }}
        titleStyle={{
          fill: axisTitle.fill,
          fontSize: axisTitle.fontSize,
          fontFamily: axisTitle.fontFamily,
          fontWeight: axisTitle.fontWeight,
        }}
      >
        {/* Cells */}
        {__data.map((d) => {
          const x = (xScale(d.wacc) ?? 0) + cellPadding / 2;
          const y = (yScale(d.growthRate) ?? 0) + cellPadding / 2;
          const w = Math.max(0, cellWidth - cellPadding);
          const h = Math.max(0, cellHeight - cellPadding);
          const cellKey = `${d.waccIndex}-${d.growthIndex}`;
          const isHovered = hoveredKey === cellKey;
          const fill = colorScale(d.value) as string;
          const staggerIdx = centerDistance(d.waccIndex, d.growthIndex);
          const textColor = getTextColor(d.value);

          return (
            <React.Fragment key={`cell-${uid}-${d.waccIndex}-${d.growthIndex}`}>
              <AnimatedElement
                animate={animate}
                element="rect"
                x={x}
                y={y}
                width={w}
                height={h}
                rx={cellRadius}
                fill={fill}
                opacity={isHovered ? 0.8 : 1}
                variants={cellVariants}
                custom={staggerIdx}
                onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                  handleMouseMove(e, cellKey, {
                    wacc: d.wacc,
                    growthRate: d.growthRate,
                    value: d.value,
                    isBaseCase: d.isBaseCase,
                  })
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: 'pointer' }}
              />

              {/* Base case highlight */}
              {d.isBaseCase && (
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  rx={cellRadius}
                  fill="none"
                  stroke={baseCaseBorder.stroke}
                  strokeWidth={baseCaseBorder.strokeWidth}
                  pointerEvents="none"
                />
              )}

              {/* Cell value text */}
              <AnimatedElement
                animate={animate}
                element="text"
                x={x + w / 2}
                y={y + h / 2}
                textAnchor="middle"
                dominantBaseline="central"
                fill={textColor}
                fontSize={cellValue.fontSize}
                fontFamily={cellValue.fontFamily}
                fontWeight={cellValue.fontWeight}
                variants={textVariants}
                custom={staggerIdx}
                pointerEvents="none"
              >
                ${d.value}B
              </AnimatedElement>
            </React.Fragment>
          );
        })}

        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'cartesian',
            innerWidth,
            innerHeight,
            resolveX: (v) => {
              if (typeof v === 'string') {
                const bandX = xScale(v);
                return bandX != null ? bandX + cellWidth / 2 : null;
              }
              return null;
            },
            resolveY: (v) => {
              if (typeof v === 'string') {
                const bandY = yScale(v);
                return bandY != null ? bandY + cellHeight / 2 : null;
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
      </MatrixFrame>
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              WACC: {data.wacc} | Growth: {data.growthRate}
            </div>
            <div>Enterprise Value: ${data.value}B</div>
            {data.isBaseCase && (
              <div style={{ marginTop: 2, fontStyle: 'italic' }}>Base Case</div>
            )}
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
