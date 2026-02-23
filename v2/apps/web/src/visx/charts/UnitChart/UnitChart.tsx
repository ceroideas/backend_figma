import React from 'react';
import { Group } from '@visx/group';
import { scaleBand } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData } from './UnitChart.data';
import type { UnitCell } from './UnitChart.data';
import { createUnitStyles } from './UnitChart.styles';
import { createUnitChartMotion, unitVariants as __unitVariants_default, rowLabelVariants as __rowLabelVariants_default } from './UnitChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function UnitChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createUnitStyles,
    createMotion: createUnitChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const unitVariants = (motionResult?.unitVariants ?? __unitVariants_default) as typeof __unitVariants_default;
  const rowLabelVariants = (motionResult?.rowLabelVariants ?? __rowLabelVariants_default) as typeof __rowLabelVariants_default;
  const { margin, categoryColors, unitGap, unitCornerRadius, unitOpacity, rowLabel, countLabel } = mergedStyles;

  const { unitData: __data, maxCount, totalUnits } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ label: string; count: number; percentage: string }>();

  // Build cells from resolved data (not static import) so external data works
  const cells = React.useMemo(() => {
    const result: UnitCell[] = [];
    let globalIndex = 0;
    for (let row = 0; row < __data.length; row++) {
      const cat = __data[row];
      for (let col = 0; col < cat.count; col++) {
        result.push({
          category: cat.label,
          color: cat.color,
          row,
          col,
          globalIndex,
        });
        globalIndex++;
      }
    }
    return result;
  }, [__data]);

  // Build a mapping from category label to themed color
  const categoryColorMap = React.useMemo(() => {
    const map: Record<string, string> = {};
    __data.forEach((d, i) => {
      map[d.label] = (categoryColors as string[])[i] ?? d.color;
    });
    return map;
  }, [__data, categoryColors]);

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  /** Band scale for category rows. */
  const rowScale = scaleBand<string>({
    domain: __data.map((d) => d.label),
    range: [0, innerHeight],
    padding: 0.3,
  });

  const bandwidth = rowScale.bandwidth();
  /** Each unit square is sized to fit the row height with gaps. */
  const unitSize = Math.min(
    bandwidth,
    (innerWidth - unitGap * (maxCount - 1)) / maxCount,
  );

  if (unitSize <= 0) return null;

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group top={margin.top} left={margin.left}>
          {/* Row labels */}
          {__data.map((cat, row) => {
            const y = (rowScale(cat.label) ?? 0) + bandwidth / 2;

            return (
              <AnimatedElement
                key={`label-${uid}-${row}`}
                animate={animate}
                element="text"
                x={-12}
                y={y}
                textAnchor="end"
                dominantBaseline="central"
                fill={rowLabel.fill}
                fontSize={rowLabel.fontSize}
                fontFamily={rowLabel.fontFamily}
                fontWeight={rowLabel.fontWeight}
                variants={rowLabelVariants}
                custom={row}
              >
                {cat.label}
              </AnimatedElement>
            );
          })}

          {/* Unit squares */}
          {cells.map((cell) => {
            const rowY = rowScale(cell.category) ?? 0;
            const centeredY = rowY + (bandwidth - unitSize) / 2;
            const x = cell.col * (unitSize + unitGap);
            const y = centeredY;
            const isHovered = hoveredKey === cell.globalIndex;

            return (
              <AnimatedElement
                key={`unit-${uid}-${cell.globalIndex}`}
                animate={animate}
                element="rect"
                x={x}
                y={y}
                width={unitSize}
                height={unitSize}
                rx={unitCornerRadius}
                fill={categoryColorMap[cell.category] ?? cell.color}
                opacity={isHovered ? 1 : unitOpacity}
                variants={unitVariants}
                custom={cell.globalIndex}
                style={{ transformOrigin: `${x + unitSize / 2}px ${y + unitSize / 2}px`, cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGRectElement>) => {
                  const catData = __data.find(d => d.label === cell.category);
                  const count = catData?.count ?? 0;
                  handleMouseMove(e, cell.globalIndex, {
                    label: cell.category,
                    count,
                    percentage: totalUnits > 0 ? `${Math.round((count / totalUnits) * 1000) / 10}%` : '0%',
                  });
                }}
                onMouseLeave={handleMouseLeave}
              />
            );
          })}

          {/* Count labels at the end of each row */}
          {__data.map((cat, row) => {
            const y = (rowScale(cat.label) ?? 0) + bandwidth / 2;
            const x = cat.count * (unitSize + unitGap) + 8;

            return (
              <text
                key={`count-${uid}-${row}`}
                x={x}
                y={y}
                dominantBaseline="central"
                fill={countLabel.fill}
                fontSize={countLabel.fontSize}
                fontFamily={countLabel.fontFamily}
                fontWeight={countLabel.fontWeight}
              >
                {cat.count}
              </text>
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'pixel',
              innerWidth,
              innerHeight,
              resolveX: (v) => (typeof v === 'number' ? v : null),
              resolveY: (v) => (typeof v === 'number' ? v : null),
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
        </Group>
      </svg>
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
            <div>Count: {data.count}</div>
            <div>Share: {data.percentage}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
