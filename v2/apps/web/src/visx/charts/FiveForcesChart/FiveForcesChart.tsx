import React from 'react';
import { Point } from '@visx/point';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { MAX_SCORE, getThreatLevel, resolveData } from './FiveForcesChart.data';
import type { ForceDatum } from './FiveForcesChart.data';
import { createFiveForcesStyles, threatColor } from './FiveForcesChart.styles';
import { createFiveForcesChartMotion, pathVariants as __pathVariants_default, fillVariants as __fillVariants_default, dotVariants as __dotVariants_default } from './FiveForcesChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

const NUM_AXES = 5;

interface ForcesTooltipData {
  force: string;
  score: number;
  threat: string;
  description: string;
}

function angleForIndex(i: number): number {
  return (2 * Math.PI * i) / NUM_AXES - Math.PI / 2;
}

function pointOnCircle(
  centerX: number,
  centerY: number,
  radius: number,
  value: number,
  index: number,
): Point {
  const angle = angleForIndex(index);
  return new Point({
    x: centerX + radius * (value / MAX_SCORE) * Math.cos(angle),
    y: centerY + radius * (value / MAX_SCORE) * Math.sin(angle),
  });
}

function polygonPath(
  centerX: number,
  centerY: number,
  radius: number,
  vals: number[],
): string {
  return (
    vals
      .map((v, i) => {
        const pt = pointOnCircle(centerX, centerY, radius, v, i);
        return `${i === 0 ? 'M' : 'L'}${pt.x},${pt.y}`;
      })
      .join(' ') + ' Z'
  );
}

function ringPath(
  centerX: number,
  centerY: number,
  radius: number,
  fraction: number,
): string {
  return (
    Array.from({ length: NUM_AXES }, (_, i) => {
        const angle = angleForIndex(i);
        const x = centerX + radius * fraction * Math.cos(angle);
        const y = centerY + radius * fraction * Math.sin(angle);
        return `${i === 0 ? 'M' : 'L'}${x},${y}`;
      })
      .join(' ') + ' Z'
  );
}

const RINGS = [1, 2, 3, 4, 5];

export function FiveForcesChart({
  width,
  height,
  animate = true,
  annotations, editorActive, selectedAnnotationId, onAnnotationSelect,
  styleOverrides, motionOverrides,
  externalData,
}: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createFiveForcesStyles,
    createMotion: createFiveForcesChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const pathVariants = (motionResult?.pathVariants ?? __pathVariants_default) as typeof __pathVariants_default;
  const fillVariants = (motionResult?.fillVariants ?? __fillVariants_default) as typeof __fillVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;

  const { forcesData: __data, axes, scores } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { series, fillOpacity, strokeWidth, ring, axisLine, axisLabel, scoreLabel, centerLabel } =
    mergedStyles;

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<ForcesTooltipData>();

  const padding = 48;
  const innerWidth = width - padding * 2;
  const innerHeight = height - padding * 2;
  if (innerWidth <= 0 || innerHeight <= 0) return null;
  const radius = Math.min(innerWidth, innerHeight) / 2;
  const centerX = width / 2;
  const centerY = height / 2;

  const dataPath = polygonPath(centerX, centerY, radius, scores);

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        {/* Concentric ring outlines */}
        {RINGS.map((r) => (
          <path
            key={`ring-${uid}-${r}`}
            d={ringPath(centerX, centerY, radius, r / MAX_SCORE)}
            fill={ring.fill}
            stroke={ring.stroke}
            strokeOpacity={ring.strokeOpacity}
            strokeWidth={0.5}
          />
        ))}

        {/* Axis lines */}
        {axes.map((_, i) => {
          const angle = angleForIndex(i);
          const x2 = centerX + radius * Math.cos(angle);
          const y2 = centerY + radius * Math.sin(angle);
          return (
            <line
              key={`axis-${uid}-${i}`}
              x1={centerX}
              y1={centerY}
              x2={x2}
              y2={y2}
              stroke={axisLine.stroke}
              strokeOpacity={axisLine.strokeOpacity}
              strokeWidth={0.5}
            />
          );
        })}

        {/* Filled data polygon */}
        <AnimatedElement
          animate={animate}
          element="path"
          d={dataPath}
          fill={series.fill}
          fillOpacity={fillOpacity}
          stroke={series.stroke}
          strokeWidth={strokeWidth}
          variants={fillVariants}
          style={{ transformOrigin: `${centerX}px ${centerY}px` }}
        />

        {/* Vertex dots + labels */}
        {axes.map((label, i) => {
          const pt = pointOnCircle(centerX, centerY, radius, scores[i], i);
          const labelPt = pointOnCircle(centerX, centerY, radius, MAX_SCORE + 1, i);
          const scorePt = pointOnCircle(centerX, centerY, radius, scores[i] + 0.6, i);
          const isHovered = hoveredKey === i;
          const dotColor = threatColor(scores[i], tokens);

          return (
            <g key={`vertex-${uid}-${i}`}>
              <AnimatedElement
                animate={animate}
                element="circle"
                cx={pt.x}
                cy={pt.y}
                r={isHovered ? 6 : 4.5}
                fill={dotColor}
                stroke={tokens.colors.surface}
                strokeWidth={2}
                variants={dotVariants}
                custom={i}
                style={{ cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                  handleMouseMove(e, i, {
                    force: __data[i].force,
                    score: __data[i].score,
                    threat: getThreatLevel(__data[i].score),
                    description: __data[i].description,
                  })
                }
                onMouseLeave={handleMouseLeave}
              />

              {/* Score label near vertex */}
              <text
                x={scorePt.x}
                y={scorePt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={scoreLabel.fontSize}
                fontFamily={scoreLabel.fontFamily}
                fill={dotColor}
                fontWeight={scoreLabel.fontWeight}
                style={{ pointerEvents: 'none' }}
              >
                {scores[i]}
              </text>

              {/* Force name label */}
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize={axisLabel.fontSize}
                fontFamily={axisLabel.fontFamily}
                fill={axisLabel.fill}
                fontWeight={axisLabel.fontWeight}
                style={{ pointerEvents: 'none' }}
              >
                {label}
              </text>
            </g>
          );
        })}

        {/* Center label */}
        <text
          x={centerX}
          y={centerY + 4}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={centerLabel.fontSize}
          fontFamily={centerLabel.fontFamily}
          fill={centerLabel.fill}
          fontWeight={centerLabel.fontWeight}
          style={{ pointerEvents: 'none' }}
        >
          Industry: Software
        </text>

        {/* Annotations */}
        {annotations && annotations.length > 0 && (() => {
          const resolver: CoordinateResolver = {
            coordSystem: 'polar',
            innerWidth: radius * 2,
            innerHeight: radius * 2,
            resolveX: (v) => {
              if (typeof v === 'number') {
                const idx = v;
                if (idx >= 0 && idx < NUM_AXES) {
                  const pt = pointOnCircle(centerX, centerY, radius, scores[idx], idx);
                  return pt.x - (centerX - radius);
                }
              }
              return null;
            },
            resolveY: (v) => {
              if (typeof v === 'number') {
                const idx = v;
                if (idx >= 0 && idx < NUM_AXES) {
                  const pt = pointOnCircle(centerX, centerY, radius, scores[idx], idx);
                  return pt.y - (centerY - radius);
                }
              }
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
      </svg>

      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>
              {data.force}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: threatColor(data.score, tokens),
                  display: 'inline-block',
                  flexShrink: 0,
                }}
              />
              <span>
                Score: <strong>{data.score}</strong>/5 ({data.threat})
              </span>
            </div>
            <div
              style={{
                marginTop: 4,
                fontSize: 11,
                color: tokens.colors.textMuted,
              }}
            >
              {data.description}
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
