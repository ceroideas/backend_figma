import React from 'react';
import { scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { getEvolution, getVisibility, getName, getId, getEvolutionStage, stageBoundaries, stageLabels, resolveData } from './WardleyMap.data';
import type { WardleyComponent } from './WardleyMap.data';
import { createWardleyStyles } from './WardleyMap.styles';
import { createWardleyMapMotion, nodeVariants as __nodeVariants_default, labelVariants as __labelVariants_default, edgeVariants as __edgeVariants_default } from './WardleyMap.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface WardleyTooltipData {
  name: string;
  evolution: number;
  visibility: number;
  stage: string;
}

export function WardleyMap({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createWardleyStyles,
    createMotion: createWardleyMapMotion,
    styleOverrides,
    motionOverrides,
  });
  const nodeVariants = (motionResult?.nodeVariants ?? __nodeVariants_default) as typeof __nodeVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;
  const edgeVariants = (motionResult?.edgeVariants ?? __edgeVariants_default) as typeof __edgeVariants_default;

  const { wardleyData: __data, wardleyEdges, nodesByVisibility } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, node, edge, stageBoundary, stageLabel, nodeLabel, axisLabel } =
    mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<WardleyTooltipData, string>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Both axes map [0, 1] to pixel range
  const xScale = scaleLinear({ domain: [0, 1], range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: [0, 1], range: [innerHeight, 0] });

  // Lookup map for quick node position resolution
  const nodeMap = new Map(__data.map((d) => [getId(d), d]));

  // Index map: maps component id -> stagger index (by visibility, high first)
  const staggerMap = new Map(nodesByVisibility.map((d, i) => [getId(d), i]));

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {/* Stage boundary dashed vertical lines */}
          {stageBoundaries.map((boundary) => {
            const x = xScale(boundary) ?? 0;
            return (
              <line
                key={`boundary-${boundary}`}
                x1={x}
                y1={0}
                x2={x}
                y2={innerHeight}
                stroke={stageBoundary.stroke}
                strokeWidth={stageBoundary.strokeWidth}
                strokeDasharray={stageBoundary.strokeDasharray}
                opacity={stageBoundary.opacity}
              />
            );
          })}

          {/* Outer border rectangle */}
          <rect
            x={0}
            y={0}
            width={innerWidth}
            height={innerHeight}
            fill="none"
            stroke={stageBoundary.stroke}
            strokeWidth={0.5}
            opacity={0.3}
          />

          {/* Stage labels at bottom */}
          {stageLabels.map((label, i) => {
            const x0 = i === 0 ? 0 : stageBoundaries[i - 1];
            const x1 = i < stageBoundaries.length ? stageBoundaries[i] : 1;
            const midX = xScale((x0 + x1) / 2) ?? 0;
            return (
              <text
                key={`stage-label-${i}`}
                x={midX}
                y={innerHeight + 28}
                textAnchor="middle"
                fill={stageLabel.fill}
                fontSize={stageLabel.fontSize}
                fontWeight={stageLabel.fontWeight}
                fontFamily={stageLabel.fontFamily}
              >
                {label}
              </text>
            );
          })}

          {/* Y-axis label */}
          <text
            x={-innerHeight / 2}
            y={-36}
            transform="rotate(-90)"
            textAnchor="middle"
            fill={axisLabel.fill}
            fontSize={axisLabel.fontSize}
            fontFamily={axisLabel.fontFamily}
            fontWeight={axisLabel.fontWeight}
          >
            Visibility
          </text>

          {/* Dependency edges */}
          {wardleyEdges.map((edgeDatum, i) => {
            const source = nodeMap.get(edgeDatum.sourceId);
            const target = nodeMap.get(edgeDatum.targetId);
            if (!source || !target) return null;

            const x1 = xScale(getEvolution(source)) ?? 0;
            const y1 = yScale(getVisibility(source)) ?? 0;
            const x2 = xScale(getEvolution(target)) ?? 0;
            const y2 = yScale(getVisibility(target)) ?? 0;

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
                strokeWidth={edge.strokeWidth}
                opacity={edge.opacity}
                variants={edgeVariants}
                custom={i}
              />
            );
          })}

          {/* Nodes + labels sorted by visibility for stagger */}
          {nodesByVisibility.map((d) => {
            const cx = xScale(getEvolution(d)) ?? 0;
            const cy = yScale(getVisibility(d)) ?? 0;
            const staggerIndex = staggerMap.get(getId(d)) ?? 0;
            const nodeId = getId(d);

            return (
              <React.Fragment key={`node-group-${uid}-${nodeId}`}>
                {/* Node circle */}
                <AnimatedElement
                  animate={animate}
                  element="circle"
                  cx={cx}
                  cy={cy}
                  r={node.r}
                  fill={node.fill}
                  stroke={node.stroke}
                  strokeWidth={node.strokeWidth}
                  variants={nodeVariants}
                  custom={staggerIndex}
                  style={{ cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                    handleMouseMove(e, nodeId, {
                      name: getName(d),
                      evolution: getEvolution(d),
                      visibility: getVisibility(d),
                      stage: getEvolutionStage(getEvolution(d)),
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Node label */}
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={cx}
                  y={cy}
                  dx={nodeLabel.dx}
                  dy={nodeLabel.dy}
                  fill={nodeLabel.fill}
                  fontSize={nodeLabel.fontSize}
                  fontFamily={nodeLabel.fontFamily}
                  fontWeight={nodeLabel.fontWeight}
                  variants={labelVariants}
                  custom={staggerIndex}
                  style={{ pointerEvents: 'none' }}
                >
                  {getName(d)}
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
                if (typeof v === 'number') return xScale(v) ?? null;
                return null;
              },
              resolveY: (v) => {
                if (typeof v === 'number') return yScale(v) ?? null;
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
        </Group>
      </svg>

      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.name}</div>
            <div><strong>Stage:</strong> {data.stage}</div>
            <div><strong>Evolution:</strong> {data.evolution.toFixed(2)}</div>
            <div><strong>Visibility:</strong> {data.visibility.toFixed(2)}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
