import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { InteractiveLegend } from '@core/components';
import { truncateLabel } from '@core/components/axes/axisLabelUtils';
import { getQuestion, categories, categoryLabels, type Category, type DivergingDatum, resolveData } from './DivergingBarChart.data';
import { createDivergingBarStyles } from './DivergingBarChart.styles';
import { createDivergingBarChartMotion, barVariants as __barVariants_default } from './DivergingBarChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface BarSegment {
  datum: DivergingDatum;
  category: Category;
  x: number;
  width: number;
  value: number;
  rowIndex: number;
}

export function DivergingBarChart({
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
    createStyles: createDivergingBarStyles,
    createMotion: createDivergingBarChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const { divergingData: __data, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, bar, series, centerLine } = mergedStyles;
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ datum: DivergingDatum }>();
  const { axisTooltip, onLabelTooltip, showAxisTooltip, hideAxisTooltip, markTouch } = useAxisLabelTooltip();
  const { hiddenSeries, toggleSeries, isVisible } = useSeriesToggle(categories);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'top' });

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const yScale = scaleBand({
    domain: yDomain,
    range: [0, innerHeight],
    padding: 0.25,
  });

  const xScale = scaleLinear({
    domain: [-100, 100],
    range: [0, innerWidth],
    nice: true,
  });

  const bandHeight = yScale.bandwidth();
  const centerX = xScale(0);

  // Build segments for each row, filtering out hidden series
  const allSegments: BarSegment[] = [];

  __data.forEach((d, rowIndex) => {
    // Negative side: stronglyDisagree, disagree extend left from center
    const negTotal = (isVisible('stronglyDisagree') ? d.stronglyDisagree : 0) +
                     (isVisible('disagree') ? d.disagree : 0);

    // stronglyDisagree is the leftmost negative segment
    if (isVisible('stronglyDisagree')) {
      allSegments.push({
        datum: d,
        category: 'stronglyDisagree',
        x: xScale(-negTotal),
        width: xScale(0) - xScale(-d.stronglyDisagree),
        value: d.stronglyDisagree,
        rowIndex,
      });
    }

    // disagree sits between stronglyDisagree and center
    if (isVisible('disagree')) {
      allSegments.push({
        datum: d,
        category: 'disagree',
        x: xScale(-d.disagree),
        width: xScale(0) - xScale(-d.disagree),
        value: d.disagree,
        rowIndex,
      });
    }

    // Neutral: thin bar centered at 0
    if (isVisible('neutral')) {
      const neutralHalfWidth = (xScale(d.neutral) - xScale(0)) / 2;
      allSegments.push({
        datum: d,
        category: 'neutral',
        x: centerX - neutralHalfWidth,
        width: neutralHalfWidth * 2,
        value: d.neutral,
        rowIndex,
      });
    }

    // Positive side: agree, stronglyAgree extend right from center
    const posAgree = isVisible('agree') ? d.agree : 0;
    if (isVisible('agree')) {
      allSegments.push({
        datum: d,
        category: 'agree',
        x: xScale(0),
        width: xScale(posAgree) - xScale(0),
        value: d.agree,
        rowIndex,
      });
    }

    // stronglyAgree extends right from the end of agree
    if (isVisible('stronglyAgree')) {
      allSegments.push({
        datum: d,
        category: 'stronglyAgree',
        x: xScale(posAgree),
        width: xScale(posAgree + d.stronglyAgree) - xScale(posAgree),
        value: d.stronglyAgree,
        rowIndex,
      });
    }
  });

  // Determine transform-origin based on category
  const getTransformOrigin = (category: Category): string => {
    if (category === 'stronglyDisagree' || category === 'disagree') return 'right';
    if (category === 'agree' || category === 'stronglyAgree') return 'left';
    return 'center';
  };

  // Truncate left labels to fit within margin
  const labelFont = { fontSize: axis.tickLabelFontSize, fontFamily: axis.tickLabelFontFamily };
  const maxLabelWidth = margin.left - 16;

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }} onTouchStart={markTouch}>
        <CartesianFrame
          width={chartWidth} height={chartHeight} margin={margin}
          xScale={xScale} yScale={yScale}
          axis={axis} grid={grid}
          useSmartAxis
          numTicksX={9}
          tickFormatX={((v: unknown) => `${Math.abs(v as number)}%`) as (v: unknown) => string}
          tickFormatY={() => ''}
          onLabelTooltip={onLabelTooltip}
        >
            {/* Question labels on the left -- with smart truncation */}
            {__data.map((d, i) => {
              const y = (yScale(getQuestion(d)) ?? 0) + bandHeight / 2;
              const fullText = getQuestion(d);
              const { text: displayText, isTruncated } = truncateLabel(fullText, maxLabelWidth, labelFont);
              return (
                <text
                  key={`label-${uid}-${i}`}
                  x={-8}
                  y={y}
                  textAnchor="end"
                  fill={axis.tickLabelColor}
                  fontSize={axis.tickLabelFontSize}
                  fontFamily={axis.tickLabelFontFamily}
                  dominantBaseline="middle"
                  style={isTruncated ? { cursor: 'help' } : undefined}
                  onMouseEnter={isTruncated ? (e: React.MouseEvent<SVGTextElement>) => {
                    const svgEl = e.currentTarget.closest('svg');
                    if (!svgEl) return;
                    const svgRect = svgEl.getBoundingClientRect();
                    const elRect = e.currentTarget.getBoundingClientRect();
                    showAxisTooltip(
                      fullText,
                      elRect.left + elRect.width / 2 - svgRect.left,
                      elRect.top - svgRect.top,
                    );
                  } : undefined}
                  onMouseLeave={isTruncated ? hideAxisTooltip : undefined}
                >
                  {displayText}
                </text>
              );
            })}

            {/* Bar segments */}
            {allSegments.map((segment, i) => {
              const y = yScale(getQuestion(segment.datum)) ?? 0;
              const isRowHovered = hoveredKey === segment.rowIndex;
              const transformOrigin = getTransformOrigin(segment.category);

              return (
                <AnimatedElement
                  key={`segment-${uid}-${i}`}
                  animate={animate}
                  element="rect"
                  x={segment.x}
                  y={y}
                  width={segment.width}
                  height={bandHeight}
                  fill={series[segment.category]}
                  opacity={isRowHovered ? 1 : 0.9}
                  rx={bar.borderRadius}
                  variants={barVariants}
                  custom={segment.rowIndex}
                  style={{ cursor: 'pointer', transformOrigin }}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, segment.rowIndex, { datum: segment.datum })
                  }
                  onMouseLeave={handleMouseLeave}
                />
              );
            })}

            {/* Percentage labels at the ends of each row */}
            {__data.map((d, i) => {
              const y = (yScale(getQuestion(d)) ?? 0) + bandHeight / 2;
              const negTotal = (isVisible('stronglyDisagree') ? d.stronglyDisagree : 0) +
                               (isVisible('disagree') ? d.disagree : 0);
              const posTotal = (isVisible('agree') ? d.agree : 0) +
                               (isVisible('stronglyAgree') ? d.stronglyAgree : 0);

              return (
                <g key={`pct-${uid}-${i}`}>
                  {negTotal > 0 && (
                    <text
                      x={xScale(-negTotal) - 6}
                      y={y}
                      textAnchor="end"
                      fill={axis.tickLabelColor}
                      fontSize={10}
                      fontFamily={axis.tickLabelFontFamily}
                      fontWeight={500}
                      dominantBaseline="middle"
                      pointerEvents="none"
                    >
                      {negTotal}%
                    </text>
                  )}
                  {posTotal > 0 && (
                    <text
                      x={xScale(posTotal) + 6}
                      y={y}
                      textAnchor="start"
                      fill={axis.tickLabelColor}
                      fontSize={10}
                      fontFamily={axis.tickLabelFontFamily}
                      fontWeight={500}
                      dominantBaseline="middle"
                      pointerEvents="none"
                    >
                      {posTotal}%
                    </text>
                  )}
                </g>
              );
            })}

            {/* Center vertical line at 0 */}
            <line
              x1={centerX}
              y1={0}
              x2={centerX}
              y2={innerHeight}
              stroke={centerLine.stroke}
              strokeWidth={centerLine.strokeWidth}
            />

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
                  if (typeof v === 'string') {
                    const bandY = yScale(v);
                    return bandY != null ? bandY + bandHeight / 2 : null;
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
        </CartesianFrame>

        <AxisLabelTooltip tooltip={axisTooltip} />

        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                {data.datum.question}
              </div>
              {categories.filter(isVisible).map((cat) => (
                <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                  <span
                    style={{
                      display: 'inline-block',
                      width: 8,
                      height: 8,
                      backgroundColor: series[cat],
                      borderRadius: 1,
                      flexShrink: 0,
                    }}
                  />
                  <span>{categoryLabels[cat]}: {data.datum[cat]}%</span>
                </div>
              ))}
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={categories.map((k) => ({ key: k, label: categoryLabels[k], color: series[k] }))}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="square"
        position="top"
      />
    </div>
  );
}
