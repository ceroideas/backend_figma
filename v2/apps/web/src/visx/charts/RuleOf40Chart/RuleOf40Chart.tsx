import React, { useState, useId } from 'react';
import { scaleLinear } from '@visx/scale';
import { motion } from 'framer-motion';
import { useTooltip, TooltipWithBounds } from '@visx/tooltip';
import { localPoint } from '@visx/event';
import { companyData, xDomain, yDomain, isAboveRule, fromExportRows} from './RuleOf40Chart.data';
import type { CompanyDatum } from './RuleOf40Chart.data';
import { createRuleOf40Styles } from './RuleOf40Chart.styles';
import { createRuleOf40ChartMotion, dotVariants as __dotVariants_default } from './RuleOf40Chart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import { deepMerge } from '@core/utils';
import { useTheme } from '@core/theme';
import { getTooltipStyles } from '@core/theme';
import { isDataPointArray } from '@core/data';
import { CartesianFrame } from '@core/components';
import { useChartInView } from '@core/motion';

interface RuleOf40TooltipData {
  name: string;
  growth: number;
  margin: number;
  combined: number;
  passes: boolean;
}

export function RuleOf40Chart({ width, height, animate = true, styleOverrides, motionOverrides , externalData }: ChartProps) {
  const { tokens, chartTheme } = useTheme();
  const inView = useChartInView();
  const baseStyles = React.useMemo(() => createRuleOf40Styles(tokens, chartTheme), [tokens, chartTheme]);
  const styles = styleOverrides ? deepMerge(baseStyles, styleOverrides) : baseStyles;
  const tooltipStyle = React.useMemo(() => getTooltipStyles(chartTheme), [chartTheme]);
  const uid = useId();
  const __motionResult = React.useMemo(
    () => motionOverrides ? createRuleOf40ChartMotion(motionOverrides as Record<string, unknown>) : null,
    [motionOverrides],
  );
  const __data: CompanyDatum[] = React.useMemo(
    () => externalData
      ? fromExportRows(externalData as ExportRow[])
      : companyData,
    [externalData],
  );

  const dotVariants = __motionResult?.dotVariants ?? __dotVariants_default;
  const { margin, axis, grid, dot, ruleLine, passRegion, failRegion, zeroLine, label, ruleLabel } = styles;
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const {
    tooltipData,
    tooltipLeft,
    tooltipTop,
    tooltipOpen,
    showTooltip,
    hideTooltip,
  } = useTooltip<RuleOf40TooltipData>();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({
    domain: xDomain,
    range: [0, innerWidth],
    nice: true,
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  // Rule of 40 diagonal line: y = 40 - x
  // Clipped to viewport
  const lineX1 = xDomain[0];
  const lineY1 = Math.min(yDomain[1], 40 - lineX1);
  const lineX2 = Math.min(xDomain[1], 40 - yDomain[0]);
  const lineY2 = 40 - lineX2;

  // Pass region polygon (above the line, within bounds)
  const passPolygon = [
    [xScale(lineX1), yScale(lineY1)],
    [xScale(lineX2), yScale(lineY2)],
    [xScale(lineX2), yScale(yDomain[1])],
    [xScale(lineX1), yScale(yDomain[1])],
  ].map(([px, py]) => `${px},${py}`).join(' ');

  // Fail region polygon (below the line, within bounds)
  const failPolygon = [
    [xScale(lineX1), yScale(lineY1)],
    [xScale(lineX2), yScale(lineY2)],
    [xScale(xDomain[1]), yScale(yDomain[0])],
    [xScale(xDomain[0]), yScale(yDomain[0])],
  ].map(([px, py]) => `${px},${py}`).join(' ');

  const handleMouseMove = (
    event: React.MouseEvent<SVGCircleElement>,
    d: CompanyDatum,
    index: number,
  ) => {
    const point = localPoint(event);
    if (!point) return;
    setHoveredIndex(index);
    showTooltip({
      tooltipData: {
        name: d.name,
        growth: d.growth,
        margin: d.margin,
        combined: d.growth + d.margin,
        passes: isAboveRule(d),
      },
      tooltipLeft: point.x + margin.left,
      tooltipTop: point.y + margin.top,
    });
  };

  const handleMouseLeave = () => {
    setHoveredIndex(null);
    hideTooltip();
  };

  return (
    <div style={{ position: 'relative' }}>
      <CartesianFrame
        width={width}
        height={height}
        margin={margin}
        xScale={xScale}
        yScale={yScale}
        axis={axis}
        grid={grid}
        numTicksX={6}
        showGridColumns
        tickFormatX={((v: unknown) => `${v}%`) as (v: unknown) => string}
        tickFormatY={((v: unknown) => `${v}%`) as (v: unknown) => string}
      >
          {/* Pass/Fail shaded regions */}
          <polygon points={passPolygon} fill={passRegion.fill} opacity={passRegion.opacity} />
          <polygon points={failPolygon} fill={failRegion.fill} opacity={failRegion.opacity} />

          {/* Zero lines */}
          {xScale(0) >= 0 && xScale(0) <= innerWidth && (
            <line
              x1={xScale(0)}
              y1={0}
              x2={xScale(0)}
              y2={innerHeight}
              stroke={zeroLine.stroke}
              strokeWidth={zeroLine.strokeWidth}
            />
          )}
          {yScale(0) >= 0 && yScale(0) <= innerHeight && (
            <line
              x1={0}
              y1={yScale(0)}
              x2={innerWidth}
              y2={yScale(0)}
              stroke={zeroLine.stroke}
              strokeWidth={zeroLine.strokeWidth}
            />
          )}

          {/* Rule of 40 diagonal line */}
          <line
            x1={xScale(lineX1)}
            y1={yScale(lineY1)}
            x2={xScale(lineX2)}
            y2={yScale(lineY2)}
            stroke={ruleLine.stroke}
            strokeWidth={ruleLine.strokeWidth}
            strokeDasharray={ruleLine.strokeDasharray}
          />

          {/* Rule of 40 label */}
          <text
            x={xScale(lineX2) - 10}
            y={yScale(lineY2) - 8}
            textAnchor="end"
            fill={ruleLabel.fill}
            fontSize={ruleLabel.fontSize}
            fontFamily={ruleLabel.fontFamily}
            fontWeight={ruleLabel.fontWeight}
          >
            Rule of 40
          </text>

          {/* Company dots */}
          {companyData.map((d, i) => {
            const cx = xScale(d.growth) ?? 0;
            const cy = yScale(d.margin) ?? 0;
            const r = d.isOwn ? dot.ownRadius : dot.radius;
            const color = d.isOwn ? dot.ownColor : dot.defaultColor;
            const sw = d.isOwn ? dot.ownStrokeWidth : dot.strokeWidth;
            const isHovered = hoveredIndex === i;

            return (
              <React.Fragment key={`dot-${uid}-${i}`}>
                {animate ? (
                  <motion.circle
                    cx={cx}
                    cy={cy}
                    r={isHovered ? r + 2 : r}
                    fill={color}
                    fillOpacity={dot.opacity}
                    stroke={dot.stroke}
                    strokeWidth={isHovered ? sw + 1 : sw}
                    variants={dotVariants}
                    initial="hidden"
                    animate={inView ? 'visible' : 'hidden'}
                    custom={i}
                    style={{ cursor: 'pointer', filter: isHovered ? tokens.shadows.dropShadow : 'none' }}
                    onMouseMove={(e: React.MouseEvent<SVGCircleElement>) => handleMouseMove(e, d, i)}
                    onMouseLeave={handleMouseLeave}
                  />
                ) : (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isHovered ? r + 2 : r}
                    fill={color}
                    fillOpacity={dot.opacity}
                    stroke={dot.stroke}
                    strokeWidth={isHovered ? sw + 1 : sw}
                    style={{ cursor: 'pointer', filter: isHovered ? tokens.shadows.dropShadow : 'none' }}
                    onMouseMove={(e) => handleMouseMove(e, d, i)}
                    onMouseLeave={handleMouseLeave}
                  />
                )}

                {/* Company name label */}
                <text
                  x={cx}
                  y={cy - r - 4}
                  textAnchor="middle"
                  fill={label.fill}
                  fontSize={label.fontSize}
                  fontFamily={label.fontFamily}
                  fontWeight={d.isOwn ? 600 : label.fontWeight}
                  pointerEvents="none"
                >
                  {d.name}
                </text>
              </React.Fragment>
            );
          })}

      </CartesianFrame>

      {tooltipOpen && tooltipData && (
        <TooltipWithBounds
          left={tooltipLeft}
          top={tooltipTop}
          style={tooltipStyle}
        >
          <div style={{ fontWeight: 600 }}>{tooltipData.name}</div>
          <div>Growth: {tooltipData.growth}%</div>
          <div>Margin: {tooltipData.margin}%</div>
          <div>
            Combined: {tooltipData.combined}%{' '}
            <span style={{ color: tooltipData.passes ? tokens.colors.positive : tokens.colors.negative, fontWeight: 600 }}>
              ({tooltipData.passes ? 'Pass' : 'Fail'})
            </span>
          </div>
        </TooltipWithBounds>
      )}
    </div>
  );
}
