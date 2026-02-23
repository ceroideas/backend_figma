import React from 'react';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { AnnotationLayer } from '@core/components';
import {
  perspectiveLabels,
  perspectiveOrder,
  resolveData,
} from './StrategyMapChart.data';
import type { Perspective } from './StrategyMapChart.data';
import { createStrategyMapStyles } from './StrategyMapChart.styles';
import { createStrategyMapChartMotion, laneVariants as __laneVariants_default, nodeVariants as __nodeVariants_default, arrowVariants as __arrowVariants_default, labelVariants as __labelVariants_default } from './StrategyMapChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';

export function StrategyMapChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createStrategyMapStyles,
    createMotion: createStrategyMapChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const laneVariants = (motionResult?.laneVariants ?? __laneVariants_default) as typeof __laneVariants_default;
  const nodeVariants = (motionResult?.nodeVariants ?? __nodeVariants_default) as typeof __nodeVariants_default;
  const arrowVariants = (motionResult?.arrowVariants ?? __arrowVariants_default) as typeof __arrowVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const __resolved = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { objectives, objectiveLinks, objectiveById } = __resolved;
  const __data = __resolved.perspectiveOrder;

  const seriesKeys = __data as string[];
  const { isVisible, toggleSeries } = useSeriesToggle(seriesKeys);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'bottom' });

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ label: string; perspective: string }>();

  const { margin, laneColors, laneFillOpacity, laneBorderOpacity, laneLabel, node, nodeLabel, arrow } = mergedStyles;

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const visiblePerspectives = __data.filter((p) => isVisible(p));
  const visibleObjectives = objectives.filter((o) => isVisible(o.perspective));
  const visibleLinks = objectiveLinks.filter((lk) => {
    const src = objectiveById.get(lk.sourceId);
    const tgt = objectiveById.get(lk.targetId);
    return src && tgt && isVisible(src.perspective) && isVisible(tgt.perspective);
  });

  const laneCount = visiblePerspectives.length;
  const laneGap = 8;
  const laneHeight = laneCount > 0 ? (innerHeight - laneGap * (laneCount - 1)) / laneCount : 0;

  const laneCenterY = (index: number) => index * (laneHeight + laneGap) + laneHeight / 2;
  const laneTopY = (index: number) => index * (laneHeight + laneGap);
  const laneIndex = (p: Perspective) => visiblePerspectives.indexOf(p);

  const nodesPerLane = visiblePerspectives.map((p) => visibleObjectives.filter((o) => o.perspective === p).length);
  const maxNodesInLane = Math.max(...nodesPerLane, 1);
  const nodeGap = 12;
  const nw = Math.min(
    Math.max((innerWidth - nodeGap * (maxNodesInLane + 1)) / maxNodesInLane, 70),
    180,
  );
  const charPerLine = Math.max(Math.floor(nw / 6.5), 8);
  const nh = Math.min(laneHeight - 16, 52);

  const wrapLabel = (label: string): string[] => {
    const words = label.replace(/\n/g, ' ').split(/\s+/);
    const lines: string[] = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (test.length > charPerLine && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines;
  };

  const nodeX = (nx: number) => nx * innerWidth;
  const nodeY = (p: Perspective) => laneCenterY(laneIndex(p));

  const markerId = `arrow-${uid}`;

  const laneColorScale = (key: string) => laneColors[key as keyof typeof laneColors] ?? tokens.colors.series.blue;

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }}>
        <svg width={chartWidth} height={chartHeight} style={{ overflow: 'visible' }}>
          <defs>
            <marker
              id={markerId}
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth={arrow.markerSize}
              markerHeight={arrow.markerSize}
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill={arrow.stroke} opacity={arrow.opacity} />
            </marker>
          </defs>

          <Group left={margin.left} top={margin.top}>
            {/* Swim lanes */}
            {visiblePerspectives.map((p, i) => {
              const color = laneColors[p as keyof typeof laneColors];
              const y = laneTopY(i);
              return (
                <g key={`lane-${uid}-${p}`}>
                  <AnimatedElement
                    animate={animate}
                    element="rect"
                    x={0}
                    y={y}
                    width={innerWidth}
                    height={laneHeight}
                    rx={6}
                    fill={color}
                    fillOpacity={laneFillOpacity}
                    stroke={color}
                    strokeOpacity={laneBorderOpacity}
                    strokeWidth={1}
                    variants={laneVariants}
                    custom={i}
                  />
                  {/* Lane label */}
                  <AnimatedElement
                    animate={animate}
                    element="text"
                    x={-12}
                    y={laneCenterY(i) + 4}
                    textAnchor="end"
                    fill={laneLabel.fill}
                    fontSize={laneLabel.fontSize}
                    fontFamily={laneLabel.fontFamily}
                    fontWeight={laneLabel.fontWeight}
                    variants={laneVariants}
                    custom={i}
                  >
                    {perspectiveLabels[p]}
                  </AnimatedElement>
                </g>
              );
            })}

            {/* Arrows connecting objectives */}
            {visibleLinks.map((lk, i) => {
              const source = objectiveById.get(lk.sourceId)!;
              const target = objectiveById.get(lk.targetId)!;
              const sx = nodeX(source.nx);
              const sy = nodeY(source.perspective);
              const tx = nodeX(target.nx);
              const ty = nodeY(target.perspective);

              const sourceUp = laneIndex(source.perspective) > laneIndex(target.perspective);
              const syAdj = sourceUp ? sy - nh / 2 : sy + nh / 2;
              const tyAdj = sourceUp ? ty + nh / 2 : ty - nh / 2;

              const midY = (syAdj + tyAdj) / 2;
              const d = `M${sx},${syAdj} C${sx},${midY} ${tx},${midY} ${tx},${tyAdj}`;

              return (
                <AnimatedElement
                  key={`arrow-${uid}-${i}`}
                  animate={animate}
                  element="path"
                  d={d}
                  fill="none"
                  stroke={arrow.stroke}
                  strokeWidth={arrow.strokeWidth}
                  markerEnd={`url(#${markerId})`}
                  variants={arrowVariants}
                  custom={i}
                  style={{ opacity: arrow.opacity }}
                />
              );
            })}

            {/* Objective nodes */}
            {visibleObjectives.map((obj, i) => {
              const cx = nodeX(obj.nx);
              const cy = nodeY(obj.perspective);
              const color = laneColors[obj.perspective as keyof typeof laneColors];
              const lines = wrapLabel(obj.label);
              const lineHeight = 11;

              return (
                <g
                  key={`obj-${uid}-${obj.id}`}
                  onMouseMove={(e: React.MouseEvent<SVGGElement>) =>
                    handleMouseMove(e, i, { label: obj.label.replace(/\n/g, ' '), perspective: perspectiveLabels[obj.perspective] })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                >
                  <AnimatedElement
                    animate={animate}
                    element="rect"
                    x={cx - nw / 2}
                    y={cy - nh / 2}
                    width={nw}
                    height={nh}
                    rx={node.rx}
                    fill={color}
                    fillOpacity={node.fillOpacity}
                    stroke={color}
                    strokeWidth={node.strokeWidth}
                    variants={nodeVariants}
                    custom={i}
                  />
                  {lines.map((line, li) => {
                    const lineY = cy + (li - (lines.length - 1) / 2) * lineHeight + 1;
                    return (
                      <AnimatedElement
                        key={`objlbl-${uid}-${obj.id}-${li}`}
                        animate={animate}
                        element="text"
                        x={cx}
                        y={lineY}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill={nodeLabel.fill}
                        fontSize={nodeLabel.fontSize}
                        fontFamily={nodeLabel.fontFamily}
                        fontWeight={nodeLabel.fontWeight}
                        variants={labelVariants}
                        custom={i}
                        pointerEvents="none"
                      >
                        {line}
                      </AnimatedElement>
                    );
                  })}
                </g>
              );
            })}

            {/* Annotations */}
            {annotations && annotations.length > 0 && (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'pixel',
                innerWidth,
                innerHeight,
                resolveX: (v) => {
                  if (typeof v === 'number') return Math.min(Math.max(v, 0), innerWidth);
                  return null;
                },
                resolveY: (v) => Math.min(Math.max(v, 0), innerHeight),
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
              <div>{data.perspective}</div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={perspectiveOrder.map((k) => ({
          key: k,
          label: perspectiveLabels[k],
          color: laneColorScale(k),
        }))}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="square"
        position="bottom"
      />
    </div>
  );
}
