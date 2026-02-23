import React from 'react';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { getStem, getLeaves, resolveData } from './StemLeafChart.data';
import type { StemLeafRow } from './StemLeafChart.data';
import { createStemLeafStyles } from './StemLeafChart.styles';
import { createStemLeafChartMotion, rowVariants as __rowVariants_default, leafVariants as __leafVariants_default } from './StemLeafChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { Variants } from 'framer-motion';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function StemLeafChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createStemLeafStyles,
    createMotion: createStemLeafChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const rowVariants = (motionResult?.rowVariants ?? __rowVariants_default) as Variants;
  const leafVariants = (motionResult?.leafVariants ?? __leafVariants_default) as Variants;
  const { stemLeafData: __data, maxLeafCount } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ stem: number; leaves: number[]; count: number }>();

  const { margin, stem: stemStyle, leaf: leafStyle, divider, header, rowHeight, stemColumnWidth, leafCharWidth } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Center the stem-leaf display horizontally
  const totalRows = __data.length;
  const tableHeight = totalRows * rowHeight;
  const startY = Math.max(0, (innerHeight - tableHeight) / 2);

  // Position the stem column centered-ish in the available width
  const stemX = Math.min(stemColumnWidth + 20, innerWidth * 0.15);
  const dividerX = stemX + stemColumnWidth / 2 + 8;
  const leafStartX = dividerX + 12;

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {/* Header row */}
          <text
            x={stemX + stemColumnWidth / 2}
            y={startY - 10}
            textAnchor="end"
            fontSize={header.fontSize}
            fontFamily={header.fontFamily}
            fill={header.fill}
          >
            Stem
          </text>
          <text
            x={leafStartX}
            y={startY - 10}
            textAnchor="start"
            fontSize={header.fontSize}
            fontFamily={header.fontFamily}
            fill={header.fill}
          >
            Leaf
          </text>

          {/* Vertical divider line */}
          <line
            x1={dividerX}
            y1={startY - 4}
            x2={dividerX}
            y2={startY + tableHeight}
            stroke={divider.stroke}
            strokeWidth={divider.strokeWidth}
          />

          {/* Rows */}
          {__data.map((row, i) => {
            const y = startY + i * rowHeight + rowHeight / 2;
            const stemValue = getStem(row);
            const leaves = getLeaves(row);

            return (
              <AnimatedElement
                key={`row-${uid}-${i}`}
                animate={animate}
                element="g"
                variants={rowVariants}
                custom={i}
                onMouseMove={(e: React.MouseEvent<SVGGElement>) =>
                  handleMouseMove(e, i, { stem: stemValue, leaves, count: leaves.length })
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: 'pointer' }}
              >
                {/* Stem value */}
                <text
                  x={stemX + stemColumnWidth / 2}
                  y={y}
                  textAnchor="end"
                  dy="0.35em"
                  fontSize={stemStyle.fontSize}
                  fontFamily={stemStyle.fontFamily}
                  fill={stemStyle.fill}
                  fontWeight={stemStyle.fontWeight}
                >
                  {stemValue}
                </text>

                {/* Leaf count indicator (subtle) */}
                <text
                  x={dividerX - 6}
                  y={y}
                  textAnchor="end"
                  dy="0.35em"
                  fontSize={9}
                  fontFamily={header.fontFamily}
                  fill={header.fill}
                >
                  ({leaves.length})
                </text>

                {/* Leaf digits */}
                {leaves.map((leaf, j) => {
                  const lx = leafStartX + j * leafCharWidth;
                  const delay = i * 0.1 + j * 0.03;

                  return (
                    <AnimatedElement
                      key={`leaf-${uid}-${i}-${j}`}
                      animate={animate}
                      element="text"
                      x={lx}
                      y={y}
                      textAnchor="start"
                      dy="0.35em"
                      fontSize={leafStyle.fontSize}
                      fontFamily={leafStyle.fontFamily}
                      fill={leafStyle.fill}
                      fontWeight={leafStyle.fontWeight}
                      variants={leafVariants}
                      custom={delay}
                    >
                      {leaf}
                    </AnimatedElement>
                  );
                })}

                {/* Row separator (subtle horizontal line) */}
                {i < totalRows - 1 && (
                  <line
                    x1={stemX}
                    y1={y + rowHeight / 2}
                    x2={leafStartX + leaves.length * leafCharWidth}
                    y2={y + rowHeight / 2}
                    stroke={tokens.colors.borderLight}
                    strokeWidth={0.5}
                  />
                )}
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
                // Map stem index to horizontal center of the table
                if (typeof v === 'number') return Math.min(v, innerWidth);
                return innerWidth / 2;
              },
              resolveY: (v) => {
                // Map row index to vertical position
                if (typeof v === 'number') {
                  const rowIndex = Math.min(Math.max(0, v), totalRows - 1);
                  return startY + rowIndex * rowHeight + rowHeight / 2;
                }
                return innerHeight / 2;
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

          {/* Key/legend at bottom */}
          <text
            x={stemX}
            y={startY + tableHeight + 20}
            fontSize={10}
            fontFamily={header.fontFamily}
            fill={header.fill}
          >
            Key: 4 | 5 = 45
          </text>
        </Group>
      </svg>
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Stem: {data.stem}</div>
            <div>Leaves: {data.leaves.join(', ')}</div>
            <div>Count: {data.count}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
