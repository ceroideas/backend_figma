import React, { useState, useCallback } from 'react';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData } from './BalancedScorecard.data';
import { createScorecardStyles } from './BalancedScorecard.styles';
import { createBalancedScorecardMotion, quadrantVariants as __quadrantVariants_default, barVariants as __barVariants_default, targetVariants as __targetVariants_default, badgeVariants as __badgeVariants_default, centerVariants as __centerVariants_default } from './BalancedScorecard.motion';
import type { KpiDatum } from './BalancedScorecard.data';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface ScorecardTooltipData {
  perspective: string;
  kpi: string;
  actual: number;
  target: number;
  percentage: number;
  status: 'met' | 'close' | 'miss';
  unit: string;
}

function getStatus(actual: number, target: number): 'met' | 'close' | 'miss' {
  if (actual >= target) return 'met';
  if (actual >= target * 0.9) return 'close';
  return 'miss';
}

// Fixed internal coordinate system — SVG viewBox handles all scaling
const VB_W = 1000;
const VB_H = 520;

export function BalancedScorecard({
  width,
  height,
  animate = true,
  annotations,
  editorActive,
  selectedAnnotationId,
  onAnnotationSelect,
  styleOverrides, motionOverrides,
  externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createScorecardStyles,
    createMotion: createBalancedScorecardMotion,
    styleOverrides,
    motionOverrides,
  });

  const { scorecardData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const quadrantVariants = (motionResult?.quadrantVariants ?? __quadrantVariants_default) as typeof __quadrantVariants_default;
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const targetVariants = (motionResult?.targetVariants ?? __targetVariants_default) as typeof __targetVariants_default;
  const badgeVariants = (motionResult?.badgeVariants ?? __badgeVariants_default) as typeof __badgeVariants_default;
  const centerVariants = (motionResult?.centerVariants ?? __centerVariants_default) as typeof __centerVariants_default;

  // ViewBox charts need custom tooltip positioning (localPoint gives viewBox coords,
  // not screen coords). We use showTooltip/hideTooltip directly and track hoveredKey separately.
  const { handleMouseLeave: hookMouseLeave, tooltipProps, showTooltip } =
    useChartTooltip<ScorecardTooltipData, string>();
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const handleMouseLeave = useCallback(() => {
    setHoveredKey(null);
    hookMouseLeave();
  }, [hookMouseLeave]);

  const {
    perspectiveColors,
    statusBadge,
    kpiLabel: kpiLabelStyle,
    percentLabel: percentLabelStyle,
    headerLabel: headerLabelStyle,
    centerScore: centerScoreStyle,
    centerLabel: centerLabelStyle,
    targetMarkerColor,
    cardBackground,
    quadrantBorder,
  } = mergedStyles;

  // All layout computed in viewBox coordinates (VB_W x VB_H)
  const margin = mergedStyles.margin;
  const gap = mergedStyles.gap;
  const qPad = mergedStyles.quadrantPadding;
  const headerHeight = mergedStyles.headerHeight;
  const barHeight = mergedStyles.barHeight;
  const barRadius = mergedStyles.barRadius;
  const quadrantRadius = mergedStyles.quadrantRadius;

  const innerWidth = VB_W - margin.left - margin.right;
  const innerHeight = VB_H - margin.top - margin.bottom;
  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // 2x2 grid
  const quadrantWidth = (innerWidth - gap) / 2;
  const quadrantHeight = (innerHeight - gap) / 2;
  if (quadrantWidth <= 0 || quadrantHeight <= 0) return null;

  // Quadrant internals
  const qInnerWidth = quadrantWidth - qPad.left - qPad.right;
  if (qInnerWidth <= 0) return null;
  const kpiAreaTop = headerHeight + 8;
  const kpiRowHeight =
    (quadrantHeight - qPad.top - qPad.bottom - kpiAreaTop) / 3;

  // Proportional splits
  const kpiLabelWidth = qInnerWidth * 0.38;
  const badgeAreaWidth = qInnerWidth * 0.17;
  const barAreaWidth = qInnerWidth - kpiLabelWidth - badgeAreaWidth;

  // Center circle
  const centerSize = Math.min(innerWidth, innerHeight) * 0.11;
  const centerX = innerWidth / 2;
  const centerY = innerHeight / 2;

  // Overall score
  let totalPct = 0;
  let totalKpis = 0;
  __data.forEach((p) =>
    p.kpis.forEach((k) => {
      totalPct += (k.actual / k.target) * 100;
      totalKpis++;
    }),
  );
  const overallScore = Math.round(totalPct / totalKpis);

  // Tooltip: convert viewBox coords → screen coords
  const scaleX = width / VB_W;
  const scaleY = height / VB_H;
  // preserveAspectRatio="xMidYMid meet" → uniform scale, centered
  const uniformScale = Math.min(scaleX, scaleY);
  const offsetX = (width - VB_W * uniformScale) / 2;
  const offsetY = (height - VB_H * uniformScale) / 2;

  const toScreen = (vbX: number, vbY: number) => ({
    x: vbX * uniformScale + offsetX,
    y: vbY * uniformScale + offsetY,
  });

  const handleKpiMouseMove = (
    _event: React.MouseEvent<SVGElement>,
    perspective: string,
    kpi: KpiDatum,
    vbX: number,
    vbY: number,
  ) => {
    const screen = toScreen(vbX, vbY);
    setHoveredKey(`${perspective}-${kpi.name}`);
    showTooltip({
      tooltipData: {
        perspective,
        kpi: kpi.name,
        actual: kpi.actual,
        target: kpi.target,
        percentage: Math.round((kpi.actual / kpi.target) * 100),
        status: getStatus(kpi.actual, kpi.target),
        unit: kpi.unit ?? '',
      },
      tooltipLeft: screen.x,
      tooltipTop: screen.y - 10,
    });
  };

  const quadrantPositions = [
    { row: 0, col: 0 },
    { row: 0, col: 1 },
    { row: 1, col: 0 },
    { row: 1, col: 1 },
  ];

  let globalKpiIndex = 0;

  return (
    <div style={{ position: 'relative', width, height }}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ overflow: 'visible' }}
      >
        <Group left={margin.left} top={margin.top}>
          {__data.map((perspective, pIdx) => {
            const pos = quadrantPositions[pIdx];
            const qx = pos.col * (quadrantWidth + gap);
            const qy = pos.row * (quadrantHeight + gap);
            const color = perspectiveColors[perspective.key] ?? tokens.colors.textMuted;

            return (
              <AnimatedElement
                key={`quadrant-${uid}-${perspective.key}`}
                animate={animate}
                element="g"
                variants={quadrantVariants}
                custom={pIdx}
              >
                {/* Card background */}
                <rect
                  x={qx}
                  y={qy}
                  width={quadrantWidth}
                  height={quadrantHeight}
                  rx={quadrantRadius}
                  fill={cardBackground}
                  stroke={quadrantBorder}
                  strokeWidth={1}
                />

                {/* Header bar */}
                <rect
                  x={qx}
                  y={qy}
                  width={quadrantWidth}
                  height={headerHeight}
                  rx={quadrantRadius}
                  fill={color}
                />
                {/* Square bottom corners */}
                <rect
                  x={qx}
                  y={qy + headerHeight - quadrantRadius}
                  width={quadrantWidth}
                  height={quadrantRadius}
                  fill={color}
                />
                <text
                  x={qx + qPad.left}
                  y={qy + headerHeight / 2}
                  dominantBaseline="central"
                  fontSize={headerLabelStyle.fontSize}
                  fontFamily={headerLabelStyle.fontFamily}
                  fontWeight={headerLabelStyle.fontWeight}
                  fill={headerLabelStyle.fill}
                  letterSpacing={headerLabelStyle.letterSpacing}
                >
                  {perspective.perspective}
                </text>

                {/* KPI rows */}
                {perspective.kpis.map((kpi, kIdx) => {
                  const rowY = qy + qPad.top + kpiAreaTop + kIdx * kpiRowHeight;
                  const rowX = qx + qPad.left;
                  const pct = Math.round((kpi.actual / kpi.target) * 100);
                  const barW = (kpi.actual / kpi.max) * barAreaWidth;
                  const targetXPos = (kpi.target / kpi.max) * barAreaWidth;
                  const status = getStatus(kpi.actual, kpi.target);
                  const statusFill = statusBadge[status].fill;
                  const statusBg = statusBadge[status].bg;
                  const kpiKey = `${perspective.perspective}-${kpi.name}`;
                  const isHovered = hoveredKey === kpiKey;
                  const currentGlobalIdx = globalKpiIndex++;

                  const barYCenter = rowY + kpiRowHeight / 2;
                  const barXStart = rowX + kpiLabelWidth;

                  // Viewbox coords for tooltip anchor
                  const tooltipVbX = margin.left + barXStart + barW / 2;
                  const tooltipVbY = margin.top + barYCenter;

                  return (
                    <g key={`kpi-${uid}-${perspective.key}-${kIdx}`}>
                      {/* KPI label */}
                      <text
                        x={rowX}
                        y={barYCenter}
                        dominantBaseline="central"
                        fontSize={kpiLabelStyle.fontSize}
                        fontFamily={kpiLabelStyle.fontFamily}
                        fill={kpiLabelStyle.fill}
                        fontWeight={kpiLabelStyle.fontWeight}
                      >
                        {kpi.name}
                      </text>

                      {/* Bar background */}
                      <rect
                        x={barXStart}
                        y={barYCenter - barHeight / 2}
                        width={barAreaWidth}
                        height={barHeight}
                        rx={barRadius}
                        fill={mergedStyles.barBackground}
                      />

                      {/* Actual bar */}
                      <AnimatedElement
                        animate={animate}
                        element="rect"
                        x={barXStart}
                        y={barYCenter - barHeight / 2}
                        width={barW}
                        height={barHeight}
                        rx={barRadius}
                        fill={color}
                        opacity={isHovered ? 1 : 0.85}
                        variants={barVariants}
                        custom={currentGlobalIdx}
                        style={{ cursor: 'pointer' }}
                        onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                          handleKpiMouseMove(
                            e,
                            perspective.perspective,
                            kpi,
                            tooltipVbX,
                            tooltipVbY,
                          )
                        }
                        onMouseLeave={handleMouseLeave}
                      />

                      {/* Target marker */}
                      <AnimatedElement
                        animate={animate}
                        element="line"
                        x1={barXStart + targetXPos}
                        y1={barYCenter - barHeight / 2 - 2}
                        x2={barXStart + targetXPos}
                        y2={barYCenter + barHeight / 2 + 2}
                        stroke={targetMarkerColor}
                        strokeWidth={2}
                        variants={targetVariants}
                        custom={currentGlobalIdx}
                      />

                      {/* Status badge */}
                      <AnimatedElement
                        animate={animate}
                        element="g"
                        variants={badgeVariants}
                        custom={currentGlobalIdx}
                      >
                        <rect
                          x={barXStart + barAreaWidth + 6}
                          y={barYCenter - 8}
                          width={badgeAreaWidth - 10}
                          height={16}
                          rx={3}
                          fill={statusBg}
                        />
                        <text
                          x={
                            barXStart +
                            barAreaWidth +
                            6 +
                            (badgeAreaWidth - 10) / 2
                          }
                          y={barYCenter}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize={percentLabelStyle.fontSize}
                          fontFamily={percentLabelStyle.fontFamily}
                          fontWeight={percentLabelStyle.fontWeight}
                          fill={statusFill}
                        >
                          {pct}%
                        </text>
                      </AnimatedElement>
                    </g>
                  );
                })}
              </AnimatedElement>
            );
          })}

          {/* Center overall score */}
          <AnimatedElement
            animate={animate}
            element="g"
            variants={centerVariants}
          >
            <circle
              cx={centerX}
              cy={centerY}
              r={centerSize}
              fill={cardBackground}
              stroke={quadrantBorder}
              strokeWidth={1}
            />
            <text
              x={centerX}
              y={centerY - 4}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={centerScoreStyle.fontSize}
              fontFamily={centerScoreStyle.fontFamily}
              fontWeight={centerScoreStyle.fontWeight}
              fill={centerScoreStyle.fill}
            >
              {overallScore}%
            </text>
            <text
              x={centerX}
              y={centerY + 16}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={centerLabelStyle.fontSize}
              fontFamily={centerLabelStyle.fontFamily}
              fontWeight={centerLabelStyle.fontWeight}
              fill={centerLabelStyle.fill}
              letterSpacing={centerLabelStyle.letterSpacing}
            >
              OVERALL
            </text>
          </AnimatedElement>

          {/* Annotations */}
          {annotations &&
            annotations.length > 0 &&
            (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'pixel',
                innerWidth,
                innerHeight,
                resolveX: (v) =>
                  typeof v === 'number' ? v * innerWidth : null,
                resolveY: (v) => v * innerHeight,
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
            <div
              style={{
                fontWeight: 600,
                fontSize: 11,
                color: tokens.colors.textMuted,
                textTransform: 'uppercase',
                letterSpacing: 0.5,
                marginBottom: 2,
              }}
            >
              {data.perspective}
            </div>
            <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6 }}>
              {data.kpi}
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: 16,
                fontSize: 12,
              }}
            >
              <span>
                Actual:{' '}
                <strong>
                  {data.actual}
                  {data.unit}
                </strong>
              </span>
              <span>
                Target:{' '}
                <strong>
                  {data.target}
                  {data.unit}
                </strong>
              </span>
            </div>
            <div
              style={{
                marginTop: 6,
                padding: '3px 8px',
                borderRadius: 4,
                fontSize: 11,
                fontWeight: 600,
                display: 'inline-block',
                background: statusBadge[data.status].bg,
                color: statusBadge[data.status].fill,
              }}
            >
              {data.percentage}% of target
              {data.status === 'met'
                ? ' — On track'
                : data.status === 'close'
                  ? ' — Close'
                  : ' — Needs attention'}
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
