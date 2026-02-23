import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, CartesianFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { useChartLegend } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { getFeature, getImportance, getStdDev, resolveData } from './FeatureImportanceChart.data';
import { createFeatureImportanceStyles } from './FeatureImportanceChart.styles';
import { createFeatureImportanceMotion, barVariants as __barVariants_default, labelVariants as __labelVariants_default } from './FeatureImportanceChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import type { LegendItem } from '@core/components';

interface FeatureTooltipData {
  feature: string;
  importance: number;
  stdDev?: number;
  rank: number;
  type: 'positive' | 'negative';
}

type LegendKey = 'positive' | 'negative';
const legendKeys: LegendKey[] = ['positive', 'negative'];

export function FeatureImportanceChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createFeatureImportanceStyles,
    createMotion: createFeatureImportanceMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const labelVars = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const { data: __data, yDomain, xDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { isVisible, toggleSeries } = useSeriesToggle(legendKeys);
  const { chartWidth, chartHeight } = useChartLegend({ width, height, position: 'top' });
  const { margin, axis, grid } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<FeatureTooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({ domain: xDomain, range: [0, innerWidth], nice: true });
  const yScale = scaleBand({ domain: yDomain, range: [0, innerHeight], padding: 1 - mergedStyles.barHeight });
  const barH = yScale.bandwidth();
  const zeroX = xScale(0);

  const legendItems: LegendItem[] = [
    { key: 'positive', label: mergedStyles.series.positive.label, color: mergedStyles.series.positive.color },
    { key: 'negative', label: mergedStyles.series.negative.label, color: mergedStyles.series.negative.color },
  ];

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <InteractiveLegend items={legendItems} isVisible={isVisible} onToggle={toggleSeries} position="top" />
      <CartesianFrame
        width={chartWidth}
        height={chartHeight}
        margin={margin}
        xScale={xScale}
        yScale={yScale}
        axis={axis}
        grid={grid}
        useSmartAxis
        showGridColumns
        numTicksX={5}
        baseline={false}
        onLabelTooltip={onLabelTooltip}
      >
        {/* Center baseline */}
        <line
          x1={zeroX}
          y1={0}
          x2={zeroX}
          y2={innerHeight}
          stroke={mergedStyles.baseline.stroke}
          strokeWidth={mergedStyles.baseline.strokeWidth}
        />

        {/* Bars */}
        {__data.map((d, i) => {
          const importance = getImportance(d);
          const type: LegendKey = importance >= 0 ? 'positive' : 'negative';
          if (!isVisible(type)) return null;

          const y = (yScale(getFeature(d)) ?? 0);
          const barX = importance >= 0 ? zeroX : xScale(importance);
          const barW = Math.abs(xScale(importance) - zeroX);
          const fill = importance >= 0 ? mergedStyles.positiveBar.fill : mergedStyles.negativeBar.fill;
          const isHovered = hoveredIndex === i;
          const stdDev = getStdDev(d);
          const transformOrigin = `${zeroX}px ${y + barH / 2}px`;

          return (
            <React.Fragment key={`bar-${uid}-${i}`}>
              <AnimatedElement
                animate={animate}
                element="rect"
                x={barX}
                y={y}
                width={barW}
                height={barH}
                rx={mergedStyles.barRadius}
                fill={fill}
                opacity={isHovered ? 1 : 0.9}
                variants={barVariants}
                custom={i}
                style={{ transformOrigin, cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                  handleMouseMove(e, i, {
                    feature: getFeature(d),
                    importance,
                    stdDev,
                    rank: i + 1,
                    type,
                  })
                }
                onMouseLeave={handleMouseLeave}
              />

              {/* Error bar for stdDev */}
              {stdDev != null && stdDev > 0 && (() => {
                const cx = xScale(importance);
                const lo = xScale(importance - stdDev);
                const hi = xScale(importance + stdDev);
                const cy = y + barH / 2;
                const cap = mergedStyles.errorBar.capWidth;
                return (
                  <g pointerEvents="none">
                    <line x1={lo} x2={hi} y1={cy} y2={cy} stroke={mergedStyles.errorBar.stroke} strokeWidth={mergedStyles.errorBar.strokeWidth} />
                    <line x1={lo} x2={lo} y1={cy - cap / 2} y2={cy + cap / 2} stroke={mergedStyles.errorBar.stroke} strokeWidth={mergedStyles.errorBar.strokeWidth} />
                    <line x1={hi} x2={hi} y1={cy - cap / 2} y2={cy + cap / 2} stroke={mergedStyles.errorBar.stroke} strokeWidth={mergedStyles.errorBar.strokeWidth} />
                  </g>
                );
              })()}

              {/* Value label */}
              <AnimatedElement
                animate={animate}
                element="text"
                x={importance >= 0 ? xScale(importance) + 4 : xScale(importance) - 4}
                y={y + barH / 2}
                textAnchor={importance >= 0 ? 'start' : 'end'}
                dominantBaseline="middle"
                fill={mergedStyles.label.fill}
                fontSize={mergedStyles.label.fontSize}
                fontFamily={mergedStyles.label.fontFamily}
                variants={labelVars}
                custom={i}
              >
                {importance >= 0 ? '+' : ''}{importance.toFixed(2)}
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
            resolveX: (v) => xScale(Number(v)) ?? null,
            resolveY: (v) => {
              if (typeof v === 'string') {
                const bandY = yScale(v);
                return bandY != null ? bandY + barH / 2 : null;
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

      <ChartTooltip {...tooltipProps} tooltipStyle={tooltipStyle}>
        {(td) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>#{td.rank} {td.feature}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
              <span>Importance:</span>
              <strong style={{ color: td.type === 'positive' ? mergedStyles.positiveBar.fill : mergedStyles.negativeBar.fill }}>
                {td.importance >= 0 ? '+' : ''}{td.importance.toFixed(3)}
              </strong>
            </div>
            {td.stdDev != null && (
              <div style={{ fontSize: 11, color: tokens.colors.textMuted, marginTop: 2 }}>
                ± {td.stdDev.toFixed(3)} std dev
              </div>
            )}
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
