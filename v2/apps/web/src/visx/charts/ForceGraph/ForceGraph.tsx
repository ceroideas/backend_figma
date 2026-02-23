import React from 'react';
import { scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { groupLabels, resolveData } from './ForceGraph.data';
import type { ForceNode } from './ForceGraph.data';
import { createForceGraphStyles } from './ForceGraph.styles';
import { createForceGraphMotion, nodeVariants as __nodeVariants_default, edgeVariants as __edgeVariants_default, labelVariants as __labelVariants_default } from './ForceGraph.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

const GROUP_KEYS = Object.keys(groupLabels) as string[];

export function ForceGraph({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createForceGraphStyles,
    createMotion: createForceGraphMotion,
    styleOverrides,
    motionOverrides,
  });

  const nodeVariants = (motionResult?.nodeVariants ?? __nodeVariants_default) as typeof __nodeVariants_default;
  const edgeVariants = (motionResult?.edgeVariants ?? __edgeVariants_default) as typeof __edgeVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const { nodes: __data, edges, getNodeById } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const seriesKeys = React.useMemo(() => {
    const keys = Array.from(new Set(__data.map((n) => String(n.group))));
    return keys.sort();
  }, [__data]);

  const { hiddenSeries, toggleSeries, isVisible } = useSeriesToggle(seriesKeys);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'right' });

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ label: string; group: string; connections: number }, string>();

  const { margin, groupColors, node: nodeStyle, edge: edgeStyle, label: labelStyle } = mergedStyles;

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear<number>({ domain: [0, 1], range: [0, innerWidth] });
  const yScale = scaleLinear<number>({ domain: [0, 1], range: [0, innerHeight] });

  const visibleNodes = __data.filter((n) => isVisible(String(n.group)));
  const visibleNodeIds = new Set(visibleNodes.map((n) => n.id));
  const visibleEdges = edges.filter(
    (e) => visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target),
  );

  const connectionCounts = React.useMemo(() => {
    const counts: Record<string, number> = {};
    for (const e of edges) {
      counts[e.source] = (counts[e.source] ?? 0) + 1;
      counts[e.target] = (counts[e.target] ?? 0) + 1;
    }
    return counts;
  }, [edges]);

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
        <svg width={chartWidth} height={chartHeight} style={{ overflow: 'visible' }}>
          <Group left={margin.left} top={margin.top}>
            {/* Edges drawn first (behind nodes) */}
            {visibleEdges.map((e, i) => {
              const source = getNodeById(e.source);
              const target = getNodeById(e.target);
              if (!source || !target) return null;

              const x1 = xScale(source.x) ?? 0;
              const y1 = yScale(source.y) ?? 0;
              const x2 = xScale(target.x) ?? 0;
              const y2 = yScale(target.y) ?? 0;

              return (
                <AnimatedElement
                  key={`edge-${uid}-${i}`}
                  animate={animate}
                  element="line"
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={edgeStyle.stroke}
                  strokeWidth={edgeStyle.strokeWidth}
                  opacity={edgeStyle.opacity}
                  variants={edgeVariants}
                  custom={i}
                />
              );
            })}

            {/* Nodes */}
            {visibleNodes.map((n) => {
              const cx = xScale(n.x) ?? 0;
              const cy = yScale(n.y) ?? 0;
              const color = groupColors[n.group] ?? groupColors[0];
              const isHovered = hoveredKey === n.id;

              return (
                <AnimatedElement
                  key={`node-${uid}-${n.id}`}
                  animate={animate}
                  element="circle"
                  cx={cx}
                  cy={cy}
                  r={isHovered ? nodeStyle.radius + 2 : nodeStyle.radius}
                  fill={color}
                  stroke={nodeStyle.stroke}
                  strokeWidth={isHovered ? nodeStyle.strokeWidth + 1 : nodeStyle.strokeWidth}
                  variants={nodeVariants}
                  custom={n.group}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, n.id, {
                      label: n.label,
                      group: groupLabels[n.group] ?? `Group ${n.group}`,
                      connections: connectionCounts[n.id] ?? 0,
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
              );
            })}

            {/* Labels */}
            {visibleNodes.map((n) => {
              const cx = xScale(n.x) ?? 0;
              const cy = yScale(n.y) ?? 0;

              return (
                <AnimatedElement
                  key={`label-${uid}-${n.id}`}
                  animate={animate}
                  element="text"
                  x={cx}
                  y={cy - nodeStyle.radius - 5}
                  textAnchor="middle"
                  fill={labelStyle.fill}
                  fontSize={labelStyle.fontSize}
                  fontFamily={labelStyle.fontFamily}
                  fontWeight={labelStyle.fontWeight}
                  pointerEvents="none"
                  variants={labelVariants}
                  custom={n.group}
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
                  const node = getNodeById(v);
                  return node ? xScale(node.x) ?? null : null;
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
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
              <div>Group: {data.group}</div>
              <div>Connections: {data.connections}</div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={seriesKeys.map((k) => ({
          key: k,
          label: groupLabels[Number(k)] ?? `Group ${k}`,
          color: groupColors[Number(k)] ?? groupColors[0],
        }))}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="circle"
        position="right"
      />
    </div>
  );
}
