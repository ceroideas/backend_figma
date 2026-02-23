import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, MatrixFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { nodeLabels, getSource, getTarget, getWeight, resolveData } from './AdjacencyMatrix.data';
import type { AdjacencyCell } from './AdjacencyMatrix.data';
import { createAdjacencyStyles } from './AdjacencyMatrix.styles';
import { createAdjacencyMatrixMotion, cellVariants as __cellVariants_default } from './AdjacencyMatrix.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function AdjacencyMatrix({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createAdjacencyStyles,
    createMotion: createAdjacencyMatrixMotion,
    styleOverrides,
    motionOverrides,
  });
  const cellVariants = (motionResult?.cellVariants ?? __cellVariants_default) as typeof __cellVariants_default;
  const { adjacencyData: __data, maxWeight } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ source: string; target: string; weight: number }, string>();

  const {
    margin,
    emptyColor,
    lowColor,
    highColor,
    cellPadding,
    cellRadius,
    axisLabel,
    headerLabel,
    valueText,
  } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const gridSize = Math.min(innerWidth, innerHeight);

  const xScale = scaleBand<string>({
    domain: nodeLabels,
    range: [0, gridSize],
    padding: 0.08,
  });

  const yScale = scaleBand<string>({
    domain: nodeLabels,
    range: [0, gridSize],
    padding: 0.08,
  });

  const colorScale = scaleLinear<string>({
    domain: [0, maxWeight],
    range: [lowColor, highColor],
  });

  const cellSize = Math.min(xScale.bandwidth(), yScale.bandwidth());

  /** High weight values use light text for contrast */
  const textFill = (weight: number) =>
    weight > maxWeight * 0.6 ? valueText.fillLight : valueText.fillDark;

  return (
    <div style={{ position: 'relative' }}>
      <MatrixFrame
        width={width}
        height={height}
        margin={margin}
        rowScale={yScale}
        colScale={xScale}
        colLabelPosition="top"
        colLabelRotation={-45}
        colTitle="Target Service"
        rowTitle="Source Service"
        colTitleOffset={-55}
        rowTitleOffset={-80}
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
        {__data.map((d) => {
          const source = getSource(d);
          const target = getTarget(d);
          const weight = getWeight(d);
          const cellX = xScale(target) ?? 0;
          const cellY = yScale(source) ?? 0;

          const rowIdx = nodeLabels.indexOf(source);
          const colIdx = nodeLabels.indexOf(target);
          const diagIndex = rowIdx + colIdx; // diagonal sweep stagger
          const cellKey = `${source}-${target}`;

          const fill = weight === 0 ? emptyColor : (colorScale(weight) as string);
          const isHovered = hoveredKey === cellKey;

          return (
            <g key={`cell-${uid}-${source}-${target}`}>
              <AnimatedElement
                animate={animate && weight > 0}
                element="rect"
                x={cellX + cellPadding}
                y={cellY + cellPadding}
                width={cellSize - cellPadding * 2}
                height={cellSize - cellPadding * 2}
                rx={cellRadius}
                fill={fill}
                opacity={isHovered ? 0.85 : 1}
                variants={cellVariants}
                custom={diagIndex}
                onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                  weight > 0
                    ? handleMouseMove(e, cellKey, { source, target, weight })
                    : undefined
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: weight > 0 ? 'pointer' : 'default' }}
              />
              {weight > 0 && (
                <text
                  x={cellX + cellSize / 2}
                  y={cellY + cellSize / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={textFill(weight)}
                  fontSize={valueText.fontSize}
                  fontFamily={valueText.fontFamily}
                  fontWeight={valueText.fontWeight}
                  pointerEvents="none"
                >
                  {weight}
                </text>
              )}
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.source} → {data.target}</div>
            <div>Weight: {data.weight}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
