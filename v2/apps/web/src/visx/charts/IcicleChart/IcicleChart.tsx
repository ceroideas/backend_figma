import React from 'react';
import { hierarchy } from '@visx/hierarchy';
import { Partition } from '@visx/hierarchy';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData } from './IcicleChart.data';
import type { IcicleNode } from './IcicleChart.data';
import { createIcicleStyles } from './IcicleChart.styles';
import { createIcicleChartMotion, rectVariants as __rectVariants_default } from './IcicleChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

const MIN_LABEL_WIDTH = 50;

function formatValue(value: number): string {
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${Math.round(value / 1000)}K`;
  return `$${value}`;
}

interface IcicleTooltipData {
  name: string;
  value: number;
  parentName: string;
  percentOfParent: string;
  percentOfTotal: string;
}

export function IcicleChart({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides,
  motionOverrides,
  externalData,
}: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createIcicleStyles,
    createMotion: createIcicleChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const rectVariants = (motionResult?.rectVariants ?? __rectVariants_default) as typeof __rectVariants_default;

  const { icicleData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const {
    categoryColors,
    childOpacity,
    stroke,
    strokeWidth,
    label,
    valueLabel,
    levelPadding,
  } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<IcicleTooltipData, string>();

  const root = React.useMemo(
    () =>
      hierarchy<IcicleNode>(__data)
        .sum((d) => d.value ?? 0)
        .sort((a, b) => (b.value ?? 0) - (a.value ?? 0)),
    [__data],
  );

  const innerWidth = width;
  const innerHeight = height;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const totalValue = root.value ?? 1;

  const getAncestorName = (node: any): string => {
    let current = node;
    while (current.depth > 1 && current.parent) {
      current = current.parent;
    }
    return current.depth === 1 ? current.data.name : '';
  };

  const getNodeColor = (node: any): string => {
    if (node.depth === 0) return tokens.colors.border;
    const ancestorName = getAncestorName(node);
    const baseColor = categoryColors[ancestorName] ?? tokens.colors.series.violet;
    return baseColor;
  };

  const getNodeOpacity = (node: any, isHovered: boolean): number => {
    if (isHovered) return 1;
    if (node.depth === 0) return 0.6;
    if (node.depth === 1) return 0.85;
    return childOpacity;
  };

  const onNodeMouseMove = (
    event: React.MouseEvent<SVGRectElement>,
    node: any,
  ) => {
    const nodeKey = `${node.depth}-${node.data.name}`;
    const nodeValue = node.value ?? 0;
    const parentValue = node.parent?.value ?? totalValue;
    const pctParent = ((nodeValue / parentValue) * 100).toFixed(1);
    const pctTotal = ((nodeValue / totalValue) * 100).toFixed(1);

    handleMouseMove(event, nodeKey, {
      name: node.data.name,
      value: nodeValue,
      parentName: node.parent?.data.name ?? '',
      percentOfParent: pctParent,
      percentOfTotal: pctTotal,
    });
  };

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Partition<IcicleNode>
          root={root}
          size={[innerWidth, innerHeight]}
          padding={levelPadding}
        >
          {(partitionData) => {
            const nodes = partitionData.descendants();
            const depthCounters: Record<number, number> = {};
            return (
              <Group>
                {nodes.map((node) => {
                  const nodeWidth = node.x1 - node.x0;
                  const nodeHeight = node.y1 - node.y0;
                  if (nodeWidth <= 0 || nodeHeight <= 0) return null;

                  const nodeKey = `${node.depth}-${node.data.name}`;
                  const fill = getNodeColor(node);
                  const isHovered = hoveredKey === nodeKey;
                  const opacity = getNodeOpacity(node, isHovered);
                  const showLabel = nodeWidth >= MIN_LABEL_WIDTH;
                  const centerX = node.x0 + nodeWidth / 2;
                  const centerY = node.y0 + nodeHeight / 2;

                  const indexInLevel = depthCounters[node.depth] ?? 0;
                  depthCounters[node.depth] = indexInLevel + 1;

                  return (
                    <Group key={`icicle-${uid}-${nodeKey}`}>
                      <AnimatedElement
                        animate={animate}
                        element="rect"
                        x={node.x0}
                        y={node.y0}
                        width={nodeWidth}
                        height={nodeHeight}
                        rx={0}
                        fill={fill}
                        fillOpacity={opacity}
                        stroke={stroke}
                        strokeWidth={strokeWidth}
                        variants={rectVariants}
                        custom={{ depth: node.depth, indexInLevel }}
                        style={{ cursor: 'pointer' }}
                        onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                          onNodeMouseMove(e, node)
                        }
                        onMouseLeave={handleMouseLeave}
                      />
                      {showLabel && (
                        <>
                          <text
                            x={centerX}
                            y={centerY - 7}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill={label.fill}
                            fontSize={label.fontSize}
                            fontFamily={label.fontFamily}
                            fontWeight={label.fontWeight}
                            pointerEvents="none"
                          >
                            {node.data.name}
                          </text>
                          <text
                            x={centerX}
                            y={centerY + 9}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill={valueLabel.fill}
                            fontSize={valueLabel.fontSize}
                            fontFamily={valueLabel.fontFamily}
                            fontWeight={valueLabel.fontWeight}
                            pointerEvents="none"
                          >
                            {formatValue(node.value ?? 0)}
                          </text>
                        </>
                      )}
                    </Group>
                  );
                })}
              </Group>
            );
          }}
        </Partition>

        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'pixel',
            innerWidth,
            innerHeight,
            resolveX: (v) => typeof v === 'number' ? v : null,
            resolveY: (v) => typeof v === 'number' ? v : null,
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.name}</div>
            <div>
              <strong>Value:</strong> {formatValue(data.value)}
            </div>
            {data.parentName && (
              <div>
                <strong>Parent:</strong> {data.parentName}
              </div>
            )}
            <div>
              <strong>% of parent:</strong> {data.percentOfParent}%
            </div>
            <div>
              <strong>% of total:</strong> {data.percentOfTotal}%
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
