import React, { useMemo } from 'react';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData, stageLabels, computeAlluvialLayout } from './AlluvialChart.data';
import { createAlluvialStyles } from './AlluvialChart.styles';
import { createAlluvialChartMotion, nodeVariants as __nodeVariants_default, ribbonVariants as __ribbonVariants_default } from './AlluvialChart.motion';
import type { PositionedNode, PositionedFlow } from './AlluvialChart.data';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface NodeTooltipData {
  kind: 'node';
  label: string;
  stage: string;
  totalValue: number;
}

interface FlowTooltipData {
  kind: 'flow';
  sourceLabel: string;
  targetLabel: string;
  value: number;
}

type AlluvialTooltipData = NodeTooltipData | FlowTooltipData;

function formatValue(value: number): string {
  if (value >= 1000) {
    return value.toLocaleString();
  }
  return String(value);
}

export function AlluvialChart({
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
    createStyles: createAlluvialStyles,
    createMotion: createAlluvialChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const nodeVariants = (motionResult?.nodeVariants ?? __nodeVariants_default) as typeof __nodeVariants_default;
  const ribbonVariants = (motionResult?.ribbonVariants ?? __ribbonVariants_default) as typeof __ribbonVariants_default;

  const { alluvialNodes, alluvialFlows } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const {
    margin,
    nodeWidth,
    nodeColors,
    nodeStroke,
    nodeStrokeWidth,
    ribbon,
    label,
    header,
  } = mergedStyles;

  // Node tooltip — tracks hovered node by string ID
  const nodeTooltip = useChartTooltip<AlluvialTooltipData, string>();
  // Flow tooltip — tracks hovered flow by string key
  const flowTooltip = useChartTooltip<AlluvialTooltipData, string>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const layout = useMemo(() => {
    if (innerWidth <= 0 || innerHeight <= 0) return null;
    return computeAlluvialLayout(
      alluvialNodes,
      alluvialFlows,
      innerWidth,
      innerHeight,
      nodeWidth as number,
      nodeColors as Record<string, string>,
    );
  }, [alluvialNodes, alluvialFlows, innerWidth, innerHeight, nodeWidth, nodeColors]);

  // Set of flow keys connected to hovered node
  const connectedFlowKeys = useMemo(() => {
    if (!nodeTooltip.hoveredKey || !layout) return new Set<string>();
    const keys = new Set<string>();
    for (const flow of layout.flows) {
      if (flow.source === nodeTooltip.hoveredKey || flow.target === nodeTooltip.hoveredKey) {
        keys.add(`${flow.source}->${flow.target}`);
      }
    }
    return keys;
  }, [nodeTooltip.hoveredKey, layout]);

  if (innerWidth <= 0 || innerHeight <= 0 || !layout) return null;

  const numStages = stageLabels.length;

  function getFlowOpacity(flow: PositionedFlow): number {
    const key = `${flow.source}->${flow.target}`;
    // Hovered flow or connected to hovered node
    if (flowTooltip.hoveredKey === key || connectedFlowKeys.has(key)) {
      return ribbon.hoverOpacity;
    }
    // If a node is hovered, dim unconnected flows
    if (nodeTooltip.hoveredKey && !connectedFlowKeys.has(key)) {
      return 0.08;
    }
    return ribbon.opacity;
  }

  // Annotation resolver — uses pixel coordinates since alluvial has no standard axes
  const resolver: CoordinateResolver = {
    coordSystem: 'pixel',
    innerWidth,
    innerHeight,
    resolveX: (v) => (typeof v === 'number' ? v : null),
    resolveY: (v) => v,
  };

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {/* Column headers */}
          {stageLabels.map((stageName, i) => {
            const colX = numStages > 1
              ? (i / (numStages - 1)) * (innerWidth - (nodeWidth as number))
              : (innerWidth - (nodeWidth as number)) / 2;

            return (
              <text
                key={`header-${uid}-${i}`}
                x={colX + (nodeWidth as number) / 2}
                y={-12}
                textAnchor="middle"
                dominantBaseline="auto"
                fill={header.fill}
                fontSize={header.fontSize}
                fontFamily={header.fontFamily}
                fontWeight={header.fontWeight}
                pointerEvents="none"
              >
                {stageName}
              </text>
            );
          })}

          {/* Flow ribbons (rendered behind nodes) */}
          {layout.flows.map((flow) => {
            const key = `${flow.source}->${flow.target}`;
            const currentOpacity = getFlowOpacity(flow);
            const fillColor = flow.sourceNode.color;

            return (
              <AnimatedElement
                key={`flow-${uid}-${key}`}
                animate={animate}
                element="path"
                d={flow.path}
                fill={fillColor}
                stroke="none"
                opacity={currentOpacity}
                variants={ribbonVariants}
                custom={flow.sourceNode.stage}
                style={{ cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                  flowTooltip.handleMouseMove(e, key, {
                    kind: 'flow',
                    sourceLabel: flow.sourceNode.label,
                    targetLabel: flow.targetNode.label,
                    value: flow.value,
                  })
                }
                onMouseLeave={() => {
                  flowTooltip.handleMouseLeave();
                }}
              />
            );
          })}

          {/* Nodes */}
          {layout.nodes.map((node) => {
            const isHovered = nodeTooltip.hoveredKey === node.id;
            const strokeColor =
              (nodeStroke as Record<string, string>)[node.label] ?? tokens.colors.textSecondary;

            return (
              <g key={`node-${uid}-${node.id}`}>
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={node.x}
                  y={node.y}
                  width={node.width}
                  height={node.height}
                  rx={0}
                  fill={node.color}
                  stroke={strokeColor}
                  strokeWidth={
                    isHovered
                      ? (nodeStrokeWidth as number) + 1
                      : (nodeStrokeWidth as number)
                  }
                  fillOpacity={isHovered ? 1 : 0.9}
                  variants={nodeVariants}
                  custom={node.stage}
                  style={{
                    transformOrigin: `${node.x}px ${node.y + node.height / 2}px`,
                    cursor: 'pointer',
                  }}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    nodeTooltip.handleMouseMove(e, node.id, {
                      kind: 'node',
                      label: node.label,
                      stage: stageLabels[node.stage],
                      totalValue: node.totalValue,
                    })
                  }
                  onMouseLeave={nodeTooltip.handleMouseLeave}
                />

                {/* Node label with category name and count */}
                <text
                  x={
                    node.stage === 0
                      ? node.x - 6
                      : node.stage === numStages - 1
                        ? node.x + node.width + 6
                        : node.x + node.width / 2
                  }
                  y={node.y + node.height / 2}
                  textAnchor={
                    node.stage === 0
                      ? 'end'
                      : node.stage === numStages - 1
                        ? 'start'
                        : 'middle'
                  }
                  dominantBaseline="central"
                  fill={label.fill}
                  fontSize={label.fontSize}
                  fontFamily={label.fontFamily}
                  fontWeight={label.fontWeight}
                  pointerEvents="none"
                >
                  {node.label} ({formatValue(node.totalValue)})
                </text>
              </g>
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (
            <AnnotationLayer
              annotations={annotations}
              resolver={resolver}
              animate={animate}
              editorActive={editorActive}
              selectedId={selectedAnnotationId}
              onSelect={onAnnotationSelect}
            />
          )}
        </Group>
      </svg>

      {/* Node tooltip */}
      <ChartTooltip
        {...nodeTooltip.tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => data.kind === 'node' ? (
          <div>
            <div style={{ fontWeight: 600 }}>{data.label}</div>
            <div style={{ color: tokens.colors.textSecondary }}>{data.stage}</div>
            <div>{formatValue(data.totalValue)} users</div>
          </div>
        ) : null}
      </ChartTooltip>

      {/* Flow tooltip */}
      <ChartTooltip
        {...flowTooltip.tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => data.kind === 'flow' ? (
          <div>
            <div style={{ fontWeight: 600 }}>
              {data.sourceLabel} → {data.targetLabel}
            </div>
            <div>{formatValue(data.value)} users</div>
          </div>
        ) : null}
      </ChartTooltip>
    </div>
  );
}
