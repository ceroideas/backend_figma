import React, { useMemo } from 'react';
import { scaleLinear, scaleSqrt } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { InteractiveLegend } from '@core/components';
import type { LegendItem } from '@core/components';
import { resolveData } from './NetworkGraph.data';
import type { GroupKey, PositionedNode } from './NetworkGraph.data';
import { createNetworkStyles } from './NetworkGraph.styles';
import { createNetworkGraphMotion, edgeVariants as __edgeVariants_default, nodeVariants as __nodeVariants_default, labelVariants as __labelVariants_default } from './NetworkGraph.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface NetworkTooltipData {
  node: PositionedNode;
  connections: number;
  totalWeight: number;
  groupLabel: string;
  groupColor: string;
}

export function NetworkGraph({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createNetworkStyles,
    createMotion: createNetworkGraphMotion,
    styleOverrides,
    motionOverrides,
  });
  const edgeVariants = (motionResult?.edgeVariants ?? __edgeVariants_default) as typeof __edgeVariants_default;
  const nodeVariants = (motionResult?.nodeVariants ?? __nodeVariants_default) as typeof __nodeVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const { positionedNodes, edges, groupKeys } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, groups, edge, node, label } = mergedStyles;

  const groupKeyStrings = useMemo(() => groupKeys.map(String), [groupKeys]);
  const { isVisible, visibleKeys, toggleSeries } = useSeriesToggle(groupKeyStrings);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });

  const legendItems: LegendItem[] = groupKeys.map((key) => ({
    key: String(key),
    label: groups[key]?.label ?? `Group ${key}`,
    color: groups[key]?.color ?? tokens.colors.series.blue,
  }));

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<NetworkTooltipData, string>();

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Map pre-computed 0-1 positions to pixel coordinates
  const xScale = scaleLinear({ domain: [0, 1], range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: [0, 1], range: [0, innerHeight] });

  // Node size scale
  const sizeScale = scaleSqrt({
    domain: [1, 5],
    range: [node.minRadius, node.maxRadius],
  });

  // Edge weight to width scale
  const weightScale = scaleLinear({
    domain: [1, 5],
    range: [edge.minWidth, edge.maxWidth],
  });

  // Set of edges connected to hovered node
  const connectedEdgeSet = useMemo(() => {
    if (!hoveredKey) return new Set<number>();
    const set = new Set<number>();
    edges.forEach((e, i) => {
      if (e.source === hoveredKey || e.target === hoveredKey) {
        set.add(i);
      }
    });
    return set;
  }, [hoveredKey, edges]);

  // Set of node IDs connected to hovered node
  const connectedNodeSet = useMemo(() => {
    if (!hoveredKey) return new Set<string>();
    const set = new Set<string>();
    set.add(hoveredKey);
    edges.forEach((e) => {
      if (e.source === hoveredKey) set.add(e.target);
      if (e.target === hoveredKey) set.add(e.source);
    });
    return set;
  }, [hoveredKey, edges]);

  // Filter nodes by visible groups
  const visibleNodes = positionedNodes.filter((n) => isVisible(String(n.group)));

  const visibleNodeIds = useMemo(() => new Set(visibleNodes.map((n) => n.id)), [visibleNodes]);

  // Filter edges: both endpoints must be visible
  const visibleEdges = edges.filter(
    (e) => visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target),
  );

  // Helper to count connections for a node
  const getConnectionCount = (nodeId: string) =>
    edges.filter((e) => e.source === nodeId || e.target === nodeId).length;
  const getTotalEdgeWeight = (nodeId: string) =>
    edges.filter((e) => e.source === nodeId || e.target === nodeId).reduce((sum, e) => sum + e.weight, 0);

  // Node lookup
  const nodeMap = useMemo(() => new Map(positionedNodes.map((n) => [n.id, n])), [positionedNodes]);

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
        <svg width={chartWidth} height={chartHeight} style={{ overflow: 'visible' }}>
          <Group left={margin.left} top={margin.top}>
            {/* Edges — keyed on visibleKeys to re-trigger animations on toggle */}
            <g key={`edges-${visibleKeys.join('-')}`}>
            {visibleEdges.map((e, i) => {
              const sourceNode = nodeMap.get(e.source);
              const targetNode = nodeMap.get(e.target);
              if (!sourceNode || !targetNode) return null;

              const x1 = xScale(sourceNode.x) ?? 0;
              const y1 = yScale(sourceNode.y) ?? 0;
              const x2 = xScale(targetNode.x) ?? 0;
              const y2 = yScale(targetNode.y) ?? 0;
              const strokeW = weightScale(e.weight) ?? edge.minWidth;

              // Find original index for highlight lookup
              const origIndex = edges.indexOf(e);
              const isConnected = hoveredKey ? connectedEdgeSet.has(origIndex) : false;

              let edgeOpacity: number = edge.opacity;
              if (hoveredKey) {
                edgeOpacity = isConnected ? edge.highlightOpacity : edge.dimOpacity;
              }

              return (
                <AnimatedElement
                  key={`edge-${uid}-${i}`}
                  animate={animate}
                  element="line"
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={edge.stroke}
                  strokeWidth={strokeW}
                  variants={edgeVariants}
                  custom={i}
                  opacity={edgeOpacity}
                />
              );
            })}
            </g>

            {/* Nodes — keyed on visibleKeys to re-trigger animations on toggle */}
            <g key={`nodes-${visibleKeys.join('-')}`}>
            {visibleNodes.map((n) => {
              const cx = xScale(n.x) ?? 0;
              const cy = yScale(n.y) ?? 0;
              const r = sizeScale(n.size) ?? node.minRadius;
              const color = groups[n.group as GroupKey]?.color ?? groups[0]?.color ?? tokens.colors.series.blue;
              const isHovered = hoveredKey === n.id;
              const isDimmed = hoveredKey !== null && !connectedNodeSet.has(n.id);

              return (
                <AnimatedElement
                  key={`node-${uid}-${n.id}`}
                  animate={animate}
                  element="circle"
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={color}
                  fillOpacity={isDimmed ? 0.2 : 1}
                  stroke={isHovered ? tokens.colors.surface : node.stroke}
                  strokeWidth={isHovered ? node.hoverStrokeWidth : node.strokeWidth}
                  variants={nodeVariants}
                  custom={n.group}
                  style={{
                    cursor: 'pointer',
                    filter: isHovered ? tokens.shadows.dropShadow : 'none',
                  }}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, n.id, {
                      node: n,
                      connections: getConnectionCount(n.id),
                      totalWeight: getTotalEdgeWeight(n.id),
                      groupLabel: groups[n.group as GroupKey]?.label ?? `Group ${n.group}`,
                      groupColor: color,
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                />
              );
            })}
            </g>

            {/* Labels */}
            {visibleNodes.map((n) => {
              const cx = xScale(n.x) ?? 0;
              const cy = yScale(n.y) ?? 0;
              const r = sizeScale(n.size) ?? node.minRadius;
              const isDimmed = hoveredKey !== null && !connectedNodeSet.has(n.id);

              return (
                <AnimatedElement
                  key={`label-${uid}-${n.id}`}
                  animate={animate}
                  element="text"
                  x={cx}
                  y={cy - r - 4}
                  fill={label.fill}
                  fontSize={label.fontSize}
                  fontFamily={label.fontFamily}
                  fontWeight={label.fontWeight}
                  textAnchor="middle"
                  variants={labelVariants}
                  custom={n.group}
                  opacity={isDimmed ? 0.2 : 1}
                  style={{ pointerEvents: 'none' }}
                >
                  {n.label}
                </AnimatedElement>
              );
            })}

            {/* Annotations */}
            {annotations && annotations.length > 0 && (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'pixel',
                innerWidth,
                innerHeight,
                resolveX: (v) => {
                  if (typeof v === 'number') return xScale(v) ?? null;
                  return null;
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
          </Group>
        </svg>

        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                {data.node.label}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: data.groupColor,
                  }}
                />
                {data.groupLabel}
              </div>
              <div><strong>Connections:</strong> {data.connections}</div>
              <div><strong>Total weight:</strong> {data.totalWeight}</div>
            </>
          )}
        </ChartTooltip>
      </div>

      <InteractiveLegend
        items={legendItems}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="circle"
        position="right"
      />
    </div>
  );
}
