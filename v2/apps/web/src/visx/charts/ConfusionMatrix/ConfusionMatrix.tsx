import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, MatrixFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { classLabels, getActual, getPredicted, getValue, resolveData } from './ConfusionMatrix.data';
import type { ConfusionCell } from './ConfusionMatrix.data';
import { createConfusionStyles } from './ConfusionMatrix.styles';
import { createConfusionMatrixMotion, cellVariants as __cellVariants_default } from './ConfusionMatrix.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function ConfusionMatrix({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createConfusionStyles,
    createMotion: createConfusionMatrixMotion,
    styleOverrides,
    motionOverrides,
  });
  const cellVariants = (motionResult?.cellVariants ?? __cellVariants_default) as typeof __cellVariants_default;
  const { confusionData: __data, maxValue } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ actual: string; predicted: string; value: number }, string>();

  const { margin, lowColor, highColor, cellPadding, axisLabel, headerLabel, valueText } =
    mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const gridSize = Math.min(innerWidth, innerHeight);

  const xScale = scaleBand<string>({
    domain: classLabels,
    range: [0, gridSize],
    padding: 0.05,
  });

  const yScale = scaleBand<string>({
    domain: classLabels,
    range: [0, gridSize],
    padding: 0.05,
  });

  const colorScale = scaleLinear<string>({
    domain: [0, maxValue],
    range: [lowColor, highColor],
  });

  const cellSize = Math.min(xScale.bandwidth(), yScale.bandwidth());

  /** Value above half the max should use light text for contrast */
  const textFill = (value: number) =>
    value > maxValue * 0.5 ? valueText.fillLight : valueText.fillDark;

  return (
    <div style={{ position: 'relative' }}>
      <MatrixFrame
        width={width}
        height={height}
        margin={margin}
        rowScale={yScale}
        colScale={xScale}
        colLabelPosition="top"
        colTitle="Predicted"
        rowTitle="Actual"
        colTitleOffset={-40}
        rowTitleOffset={-50}
        labelStyle={{
          fill: axisLabel.fill,
          fontSize: axisLabel.fontSize,
          fontFamily: axisLabel.fontFamily,
          fontWeight: axisLabel.fontWeight,
        }}
        titleStyle={{
          fill: headerLabel.fill,
          fontSize: headerLabel.fontSize,
          fontFamily: headerLabel.fontFamily,
          fontWeight: headerLabel.fontWeight,
        }}
      >
        {/* Matrix cells */}
        {__data.map((d, i) => {
          const actual = getActual(d);
          const predicted = getPredicted(d);
          const value = getValue(d);
          const cellX = xScale(predicted) ?? 0;
          const cellY = yScale(actual) ?? 0;
          const fill = colorScale(value) as string;

          const rowIdx = classLabels.indexOf(actual);
          const colIdx = classLabels.indexOf(predicted);
          const staggerIndex = rowIdx + colIdx;
          const cellKey = `${actual}-${predicted}`;
          const isHovered = hoveredKey === cellKey;

          return (
            <g key={`cell-${uid}-${actual}-${predicted}`}>
              <AnimatedElement
                animate={animate}
                element="rect"
                x={cellX + cellPadding}
                y={cellY + cellPadding}
                width={cellSize - cellPadding * 2}
                height={cellSize - cellPadding * 2}
                rx={2}
                fill={fill}
                opacity={isHovered ? 0.8 : 1}
                variants={cellVariants}
                custom={staggerIndex}
                onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                  handleMouseMove(e, cellKey, { actual, predicted, value })
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: 'pointer' }}
              />
              <text
                x={cellX + cellSize / 2}
                y={cellY + cellSize / 2}
                textAnchor="middle"
                dominantBaseline="central"
                fill={textFill(value)}
                fontSize={valueText.fontSize}
                fontFamily={valueText.fontFamily}
                fontWeight={valueText.fontWeight}
                pointerEvents="none"
              >
                {value}
              </text>
            </g>
          );
        })}

        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'cartesian',
            innerWidth: gridSize,
            innerHeight: gridSize,
            resolveX: (v) => {
              if (typeof v === 'string') {
                const pos = xScale(v);
                return pos != null ? pos + cellSize / 2 : null;
              }
              return null;
            },
            resolveY: (v) => {
              if (typeof v === 'string') {
                const pos = yScale(v);
                return pos != null ? pos + cellSize / 2 : null;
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
              Actual: {data.actual}
            </div>
            <div>Predicted: {data.predicted}</div>
            <div>Count: {data.value}</div>
            <div style={{ fontSize: 11, color: tooltipStyle?.color, opacity: 0.7, marginTop: 2 }}>
              {data.actual === data.predicted ? 'Correct prediction' : 'Misclassification'}
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
