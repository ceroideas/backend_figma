import React, { useState, useId } from 'react';
import { scaleBand } from '@visx/scale';
import { motion } from 'framer-motion';
import { useTooltip, TooltipWithBounds } from '@visx/tooltip';
import { localPoint } from '@visx/event';
import { MatrixFrame } from '@core/components';
import {
  riskData,
  gridDomain,
  likelihoodLabels,
  impactLabels,
  fromExportRows,
} from './RiskMatrix.data';
import type { RiskDatum } from './RiskMatrix.data';
import { createRiskMatrixStyles, riskColor } from './RiskMatrix.styles';
import { createRiskMatrixMotion, cellVariants as __cellVariants_default, dotVariants as __dotVariants_default } from './RiskMatrix.motion';
import type { ChartProps, ExportRow } from '@core/types';
import { deepMerge } from '@core/utils';
import { useTheme } from '@core/theme';
import { getTooltipStyles } from '@core/theme';
import { useChartInView } from '@core/motion';

interface RiskMatrixTooltipData {
  name: string;
  likelihood: number;
  likelihoodLabel: string;
  impact: number;
  impactLabel: string;
  score: number;
}

export function RiskMatrix({ width, height, animate = true, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, chartTheme } = useTheme();
  const inView = useChartInView();
  const styles = React.useMemo(() => createRiskMatrixStyles(tokens, chartTheme), [tokens, chartTheme]);
  const tooltipStyle = React.useMemo(() => getTooltipStyles(chartTheme), [chartTheme]);
  const uid = useId();
  const __motionResult = React.useMemo(
    () => motionOverrides ? createRiskMatrixMotion(motionOverrides as Record<string, unknown>) : null,
    [motionOverrides],
  );
  const __data: RiskDatum[] = React.useMemo(
    () => externalData
      ? fromExportRows(externalData as ExportRow[])
      : riskData,
    [externalData],
  );

  const cellVariants = __motionResult?.cellVariants ?? __cellVariants_default;
  const dotVariants = __motionResult?.dotVariants ?? __dotVariants_default;
  const mergedStyles = styleOverrides
    ? deepMerge(styles, styleOverrides)
    : styles;
  const { margin, cellRadius, cellPadding, dot, riskLabel, axisLabel, axisTitle } =
    mergedStyles;

  const [hoveredCell, setHoveredCell] = useState<{
    l: number;
    i: number;
  } | null>(null);

  const {
    tooltipData,
    tooltipLeft,
    tooltipTop,
    tooltipOpen,
    showTooltip,
    hideTooltip,
  } = useTooltip<RiskMatrixTooltipData>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand<string>({
    domain: gridDomain,
    range: [0, innerWidth],
    padding: 0.05,
  });

  // Y-axis: impact 1 at bottom, 5 at top => reversed domain
  const yScale = scaleBand<string>({
    domain: [...gridDomain].reverse(),
    range: [0, innerHeight],
    padding: 0.05,
  });

  const cellWidth = xScale.bandwidth() - cellPadding;
  const cellHeight = yScale.bandwidth() - cellPadding;

  if (cellWidth <= 0 || cellHeight <= 0) return null;

  // Build flat grid cells
  const cells: { l: number; i: number; score: number }[] = [];
  for (let l = 1; l <= 5; l++) {
    for (let i = 1; i <= 5; i++) {
      cells.push({ l, i, score: l * i });
    }
  }

  // Group risks by cell
  const risksByCell: Record<string, RiskDatum[]> = {};
  riskData.forEach((d) => {
    const key = `${d.likelihood}-${d.impact}`;
    if (!risksByCell[key]) risksByCell[key] = [];
    risksByCell[key].push(d);
  });

  const handleDotMouseMove = (
    event: React.MouseEvent<SVGCircleElement>,
    risk: RiskDatum,
  ) => {
    const point = localPoint(event);
    if (!point) return;
    setHoveredCell({ l: risk.likelihood, i: risk.impact });
    showTooltip({
      tooltipData: {
        name: risk.name,
        likelihood: risk.likelihood,
        likelihoodLabel: likelihoodLabels[risk.likelihood - 1],
        impact: risk.impact,
        impactLabel: impactLabels[risk.impact - 1],
        score: risk.likelihood * risk.impact,
      },
      tooltipLeft: point.x + margin.left,
      tooltipTop: point.y + margin.top,
    });
  };

  const handleMouseLeave = () => {
    setHoveredCell(null);
    hideTooltip();
  };

  // Flat list of risk dots with stagger index
  let dotIndex = 0;

  return (
    <div style={{ position: 'relative' }}>
      <MatrixFrame
        width={width}
        height={height}
        margin={margin}
        rowScale={yScale}
        colScale={xScale}
        colTitle="Likelihood"
        rowTitle="Impact"
        colTitleOffset={38}
        rowTitleOffset={-margin.left + 14}
        labelStyle={{
          fill: axisLabel.fill,
          fontSize: axisLabel.fontSize,
          fontFamily: axisLabel.fontFamily,
          fontWeight: axisLabel.fontWeight,
        }}
        colLabelProps={(_label, i) => ({
          children: likelihoodLabels[i],
        })}
        rowLabelProps={(_label, i) => ({
          children: impactLabels[i],
        })}
        titleStyle={{
          fill: axisTitle.fill,
          fontSize: axisTitle.fontSize,
          fontFamily: axisTitle.fontFamily,
          fontWeight: axisTitle.fontWeight,
        }}
      >
        {/* Grid cells with risk-score-based coloring */}
        {cells.map((c, idx) => {
          const cx = xScale(String(c.l)) ?? 0;
          const cy = yScale(String(c.i)) ?? 0;
          const color = riskColor(c.score, tokens);
          const isHovered =
            hoveredCell?.l === c.l && hoveredCell?.i === c.i;

          return animate ? (
            <motion.rect
              key={`cell-${uid}-${c.l}-${c.i}`}
              x={cx + cellPadding / 2}
              y={cy + cellPadding / 2}
              width={cellWidth}
              height={cellHeight}
              rx={cellRadius}
              fill={color}
              fillOpacity={isHovered ? 0.35 : 0.2}
              stroke={color}
              strokeWidth={isHovered ? 1.5 : 0.5}
              strokeOpacity={0.4}
              variants={cellVariants}
              initial="hidden"
              animate={inView ? 'visible' : 'hidden'}
              custom={idx}
            />
          ) : (
            <rect
              key={`cell-${uid}-${c.l}-${c.i}`}
              x={cx + cellPadding / 2}
              y={cy + cellPadding / 2}
              width={cellWidth}
              height={cellHeight}
              rx={cellRadius}
              fill={color}
              fillOpacity={isHovered ? 0.35 : 0.2}
              stroke={color}
              strokeWidth={isHovered ? 1.5 : 0.5}
              strokeOpacity={0.4}
            />
          );
        })}

        {/* Risk dots positioned within their cells */}
        {cells.map((c) => {
          const cellKey = `${c.l}-${c.i}`;
          const risks = risksByCell[cellKey];
          if (!risks) return null;

          const cx = xScale(String(c.l)) ?? 0;
          const cy = yScale(String(c.i)) ?? 0;
          const centerX = cx + cellPadding / 2 + cellWidth / 2;
          const centerY = cy + cellPadding / 2 + cellHeight / 2;

          return risks.map((risk, rIdx) => {
            const currentDotIdx = dotIndex++;
            // Offset multiple dots within the same cell
            const offsetX = risks.length > 1
              ? (rIdx - (risks.length - 1) / 2) * (dot.radius * 2.5)
              : 0;

            return (
              <g key={`risk-${uid}-${risk.name}`}>
                {animate ? (
                  <motion.circle
                    cx={centerX + offsetX}
                    cy={centerY - 6}
                    r={dot.radius}
                    fill={dot.fill}
                    stroke={dot.stroke}
                    strokeWidth={dot.strokeWidth}
                    variants={dotVariants}
                    initial="hidden"
                    animate={inView ? 'visible' : 'hidden'}
                    custom={currentDotIdx}
                    style={{ cursor: 'pointer' }}
                    onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                      handleDotMouseMove(e, risk)
                    }
                    onMouseLeave={handleMouseLeave}
                  />
                ) : (
                  <circle
                    cx={centerX + offsetX}
                    cy={centerY - 6}
                    r={dot.radius}
                    fill={dot.fill}
                    stroke={dot.stroke}
                    strokeWidth={dot.strokeWidth}
                    style={{ cursor: 'pointer' }}
                    onMouseMove={(e) => handleDotMouseMove(e, risk)}
                    onMouseLeave={handleMouseLeave}
                  />
                )}

                {/* Risk name label below dot */}
                <text
                  x={centerX + offsetX}
                  y={centerY + 6}
                  textAnchor="middle"
                  fontSize={riskLabel.fontSize}
                  fontFamily={riskLabel.fontFamily}
                  fill={riskLabel.fill}
                  fontWeight={riskLabel.fontWeight}
                  style={{ pointerEvents: 'none' }}
                >
                  {risk.name}
                </text>
              </g>
            );
          });
        })}
      </MatrixFrame>

      {tooltipOpen && tooltipData && (
        <TooltipWithBounds
          left={tooltipLeft}
          top={tooltipTop}
          style={tooltipStyle}
        >
          <div>
            <strong>{tooltipData.name}</strong>
          </div>
          <div>
            <strong>Likelihood:</strong> {tooltipData.likelihoodLabel} (
            {tooltipData.likelihood})
          </div>
          <div>
            <strong>Impact:</strong> {tooltipData.impactLabel} (
            {tooltipData.impact})
          </div>
          <div>
            <strong>Score:</strong> {tooltipData.score}
          </div>
        </TooltipWithBounds>
      )}
    </div>
  );
}
