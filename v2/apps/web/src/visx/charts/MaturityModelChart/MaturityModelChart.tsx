import React from 'react';
import { Group } from '@visx/group';
import { Point } from '@visx/point';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { maturityLevels, MAX_LEVEL, RINGS, getCurrent, getTarget, resolveData } from './MaturityModelChart.data';
import type { MaturityModelDatum } from './MaturityModelChart.data';
import { createMaturityModelStyles } from './MaturityModelChart.styles';
import { createMaturityModelChartMotion, currentFillVariants as __currentFillVariants_default, currentStrokeVariants as __currentStrokeVariants_default, targetStrokeVariants as __targetStrokeVariants_default, dotVariants as __dotVariants_default, labelVariants as __labelVariants_default } from './MaturityModelChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

function angleForIndex(i: number, numAxes: number): number {
  return (2 * Math.PI * i) / numAxes - Math.PI / 2;
}

function pointOnCircle(cx: number, cy: number, radius: number, value: number, index: number, numAxes: number): Point {
  const angle = angleForIndex(index, numAxes);
  return new Point({
    x: cx + radius * (value / MAX_LEVEL) * Math.cos(angle),
    y: cy + radius * (value / MAX_LEVEL) * Math.sin(angle),
  });
}

function polygonPath(cx: number, cy: number, radius: number, values: number[], numAxes: number): string {
  return values
    .map((v, i) => {
      const pt = pointOnCircle(cx, cy, radius, v, i, numAxes);
      return `${i === 0 ? 'M' : 'L'}${pt.x},${pt.y}`;
    })
    .join(' ') + ' Z';
}

function ringPath(cx: number, cy: number, radius: number, level: number, numAxes: number): string {
  return Array.from({ length: numAxes }, (_, i) => {
    const angle = angleForIndex(i, numAxes);
    const r = radius * (level / MAX_LEVEL);
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    return `${i === 0 ? 'M' : 'L'}${x},${y}`;
  }).join(' ') + ' Z';
}

export function MaturityModelChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createMaturityModelStyles,
    createMotion: createMaturityModelChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const currentFillVariants = (motionResult?.currentFillVariants ?? __currentFillVariants_default) as typeof __currentFillVariants_default;
  const currentStrokeVariants = (motionResult?.currentStrokeVariants ?? __currentStrokeVariants_default) as typeof __currentStrokeVariants_default;
  const targetStrokeVariants = (motionResult?.targetStrokeVariants ?? __targetStrokeVariants_default) as typeof __targetStrokeVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const { maturityData: __data, NUM_AXES } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { current, target, ring, axisLine, axisLabel, scoreLabel, ringLabel, legend, dot } = mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ dimension: string; current: number; target: number; gap: number }>();

  const legendHeight = 36;
  const padding = 52;
  const innerWidth = width - padding * 2;
  const innerHeight = height - legendHeight - padding * 2;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const radius = Math.min(innerWidth, innerHeight) / 2;
  const centerX = width / 2;
  const centerY = (height - legendHeight) / 2;

  const currentValues = __data.map(getCurrent);
  const targetValues = __data.map(getTarget);

  const currentPath = polygonPath(centerX, centerY, radius, currentValues, NUM_AXES);
  const targetPath = polygonPath(centerX, centerY, radius, targetValues, NUM_AXES);

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group>
          {/* Concentric ring polygons */}
          {RINGS.map((level) => (
            <path
              key={`ring-${uid}-${level}`}
              d={ringPath(centerX, centerY, radius, level, NUM_AXES)}
              fill={ring.fill}
              stroke={ring.stroke}
              strokeOpacity={ring.strokeOpacity}
            />
          ))}

          {/* Ring level labels (along first axis) */}
          {RINGS.map((level) => {
            const r = radius * (level / MAX_LEVEL);
            const x = centerX + r * Math.cos(-Math.PI / 2) + 4;
            const y = centerY + r * Math.sin(-Math.PI / 2) + 12;
            return (
              <text
                key={`ringlabel-${uid}-${level}`}
                x={x}
                y={y}
                fill={ringLabel.fill}
                fontSize={ringLabel.fontSize}
                fontFamily={ringLabel.fontFamily}
                fontWeight={ringLabel.fontWeight}
              >
                {maturityLevels[level - 1]}
              </text>
            );
          })}

          {/* Axis lines from center to each vertex */}
          {__data.map((_, i) => {
            const angle = angleForIndex(i, NUM_AXES);
            const x2 = centerX + radius * Math.cos(angle);
            const y2 = centerY + radius * Math.sin(angle);
            return (
              <line
                key={`axisline-${uid}-${i}`}
                x1={centerX}
                y1={centerY}
                x2={x2}
                y2={y2}
                stroke={axisLine.stroke}
                strokeOpacity={axisLine.strokeOpacity}
              />
            );
          })}

          {/* Axis labels at outer vertices */}
          {__data.map((d, i) => {
            const angle = angleForIndex(i, NUM_AXES);
            const labelRadius = radius + 18;
            const x = centerX + labelRadius * Math.cos(angle);
            const y = centerY + labelRadius * Math.sin(angle);

            let textAnchor: 'start' | 'middle' | 'end' = 'middle';
            if (Math.cos(angle) > 0.1) textAnchor = 'start';
            else if (Math.cos(angle) < -0.1) textAnchor = 'end';

            let dy = '0.35em';
            if (Math.sin(angle) < -0.5) dy = '0em';
            else if (Math.sin(angle) > 0.5) dy = '0.7em';

            return (
              <text
                key={`axislabel-${uid}-${i}`}
                x={x}
                y={y}
                textAnchor={textAnchor}
                dy={dy}
                fill={axisLabel.fill}
                fontSize={axisLabel.fontSize}
                fontFamily={axisLabel.fontFamily}
                fontWeight={axisLabel.fontWeight}
              >
                {d.dimension}
              </text>
            );
          })}

          {/* Current state filled polygon */}
          <AnimatedElement
            animate={animate}
            element="path"
            d={currentPath}
            fill={current.fill}
            fillOpacity={current.fillOpacity}
            stroke="none"
            variants={currentFillVariants}
            style={{ transformOrigin: `${centerX}px ${centerY}px` }}
          />

          {/* Current state stroke */}
          <AnimatedElement
            animate={animate}
            element="path"
            d={currentPath}
            fill="none"
            stroke={current.stroke}
            strokeWidth={current.strokeWidth}
            strokeLinejoin="round"
            variants={currentStrokeVariants}
          />

          {/* Target state dashed outline */}
          <AnimatedElement
            animate={animate}
            element="path"
            d={targetPath}
            fill={target.fill}
            stroke={target.stroke}
            strokeWidth={target.strokeWidth}
            strokeDasharray={target.strokeDasharray}
            strokeLinejoin="round"
            variants={targetStrokeVariants}
          />

          {/* Current state dots + score labels */}
          {currentValues.map((v, i) => {
            const pt = pointOnCircle(centerX, centerY, radius, v, i, NUM_AXES);
            const d = __data[i];
            return (
              <g
                key={`cdot-${uid}-${i}`}
                onMouseMove={(e: React.MouseEvent) =>
                  handleMouseMove(e, i, {
                    dimension: d.dimension,
                    current: d.current,
                    target: d.target,
                    gap: d.target - d.current,
                  })
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: 'pointer' }}
              >
                <AnimatedElement
                  animate={animate}
                  element="circle"
                  cx={pt.x}
                  cy={pt.y}
                  r={dot.r}
                  fill={dot.currentFill}
                  stroke={tokens.colors.surface}
                  strokeWidth={dot.strokeWidth}
                  variants={dotVariants}
                  custom={i}
                />
                {/* Score label */}
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={pt.x}
                  y={pt.y - 10}
                  textAnchor="middle"
                  fill={scoreLabel.fill}
                  fontSize={scoreLabel.fontSize}
                  fontFamily={scoreLabel.fontFamily}
                  fontWeight={scoreLabel.fontWeight}
                  variants={labelVariants}
                  custom={i}
                >
                  {v}
                </AnimatedElement>
              </g>
            );
          })}

          {/* Target state dots */}
          {targetValues.map((v, i) => {
            const pt = pointOnCircle(centerX, centerY, radius, v, i, NUM_AXES);
            return (
              <AnimatedElement
                key={`tdot-${uid}-${i}`}
                animate={animate}
                element="circle"
                cx={pt.x}
                cy={pt.y}
                r={dot.r - 1}
                fill="none"
                stroke={dot.targetFill}
                strokeWidth={dot.strokeWidth}
                variants={dotVariants}
                custom={i + NUM_AXES}
              />
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'polar',
              innerWidth: width,
              innerHeight: height - legendHeight,
              centerX,
              centerY,
              resolveX: (v) => {
                if (typeof v === 'string') {
                  const idx = __data.findIndex(d => d.dimension === v);
                  if (idx < 0) return null;
                  const angle = angleForIndex(idx, NUM_AXES);
                  return centerX + (radius + 18) * Math.cos(angle);
                }
                return typeof v === 'number' ? v * width : null;
              },
              resolveY: (v) => v * (height - legendHeight),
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

      {/* Legend */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: 24,
          paddingTop: 4,
          fontSize: legend.fontSize,
          fontFamily: legend.fontFamily,
          color: legend.labelColor,
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              display: 'inline-block',
              width: 16,
              height: 3,
              backgroundColor: current.stroke,
              borderRadius: 1,
            }}
          />
          Current State
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              display: 'inline-block',
              width: 16,
              height: 0,
              borderTop: `2px dashed ${target.stroke}`,
            }}
          />
          Target State
        </span>
      </div>

      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.dimension}</div>
            <div>Current: {data.current} / {MAX_LEVEL}</div>
            <div>Target: {data.target} / {MAX_LEVEL}</div>
            <div>Gap: {data.gap > 0 ? '+' : ''}{data.gap}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
