import React, { useMemo } from 'react';
import { hierarchy } from '@visx/hierarchy';
import { Treemap as VisxTreemap, treemapSquarify } from '@visx/hierarchy';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData } from './Treemap.data';
import { createTreemapStyles } from './Treemap.styles';
import { createTreemapMotion, blockVariants as __blockVariants_default } from './Treemap.motion';
import type { TreemapDatum } from './Treemap.data';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

const MIN_LABEL_WIDTH = 40;
const MIN_LABEL_HEIGHT = 24;

interface TreemapTooltipData {
  name: string;
  value: number;
  parentCategory: string;
  percentage: string;
}

export function Treemap({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createTreemapStyles,
    createMotion: createTreemapMotion,
    styleOverrides,
    motionOverrides,
  });
  const blockVariants = (motionResult?.blockVariants ?? __blockVariants_default) as typeof __blockVariants_default;
  const { treemapData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { groupColors, padding, textColor, fontSize, fontFamily, fontWeight } =
    mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<TreemapTooltipData>();

  const root = useMemo(
    () =>
      hierarchy<TreemapDatum>(__data)
        .sum((d) => d.value ?? 0)
        .sort((a, b) => (b.value ?? 0) - (a.value ?? 0)),
    [__data],
  );

  const innerWidth = width;
  const innerHeight = height;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const totalValue = root.value ?? 1;

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <VisxTreemap
          root={root}
          size={[width, height]}
          tile={treemapSquarify}
          padding={padding}
        >
          {(treemap) =>
            treemap
              .descendants()
              .filter((node) => !node.children)
              .map((node, i) => {
                const nodeWidth = node.x1 - node.x0;
                const nodeHeight = node.y1 - node.y0;
                const parentName = node.parent?.data.name ?? '';
                const fill = groupColors[parentName] ?? tokens.colors.series.violet;
                const showLabel =
                  nodeWidth >= MIN_LABEL_WIDTH && nodeHeight >= MIN_LABEL_HEIGHT;

                const centerX = node.x0 + nodeWidth / 2;
                const centerY = node.y0 + nodeHeight / 2;
                const isHovered = hoveredKey === i;
                const pct = ((( node.value ?? 0) / totalValue) * 100).toFixed(1);

                return (
                  <Group key={`block-${uid}-${node.data.name}`}>
                    <AnimatedElement
                      animate={animate}
                      element="rect"
                      x={node.x0}
                      y={node.y0}
                      width={nodeWidth}
                      height={nodeHeight}
                      rx={3}
                      fill={fill}
                      fillOpacity={isHovered ? 1.0 : 0.85}
                      stroke={isHovered ? fill : 'none'}
                      strokeWidth={isHovered ? 2 : 0}
                      variants={blockVariants}
                      custom={i}
                      style={{
                        transformOrigin: `${centerX}px ${centerY}px`,
                        cursor: 'pointer',
                      }}
                      onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                        handleMouseMove(e, i, {
                          name: node.data.name,
                          value: node.value ?? 0,
                          parentCategory: parentName,
                          percentage: pct,
                        })
                      }
                      onMouseLeave={handleMouseLeave}
                    />
                    {showLabel && (
                      <text
                        x={centerX}
                        y={centerY}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={textColor}
                        fontSize={fontSize}
                        fontFamily={fontFamily}
                        fontWeight={fontWeight}
                        pointerEvents="none"
                      >
                        {node.data.name}
                      </text>
                    )}
                  </Group>
                );
              })
          }
        </VisxTreemap>
        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'pixel',
            innerWidth: width,
            innerHeight: height,
            resolveX: (v) => typeof v === 'number' ? v * width : null,
            resolveY: (v) => v * height,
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
      </svg>

      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div><strong>Name:</strong> {data.name}</div>
            <div><strong>Value:</strong> {data.value}</div>
            <div><strong>Category:</strong> {data.parentCategory}</div>
            <div><strong>Share:</strong> {data.percentage}%</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
