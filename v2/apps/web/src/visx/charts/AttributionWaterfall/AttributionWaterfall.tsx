import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, CartesianFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { InteractiveLegend } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { createValueFormatter } from '@core/utils';
import { resolveData } from './AttributionWaterfall.data';
import type { ProcessedAttributionDatum } from './AttributionWaterfall.data';
import { createAttributionWaterfallStyles } from './AttributionWaterfall.styles';
import { createAttributionWaterfallMotion, barVariants as __barVariants_default } from './AttributionWaterfall.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';
import { useChartLegend } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import type { LegendItem } from '@core/components';

interface WaterfallTooltipData {
  channel: string;
  value: number;
  runningTotal: number;
  pctOfTotal: number;
  type: 'positive' | 'negative' | 'total';
}

type LegendKey = 'positive' | 'negative' | 'total';
const legendKeys: LegendKey[] = ['positive', 'negative', 'total'];

export function AttributionWaterfall({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createAttributionWaterfallStyles,
    createMotion: createAttributionWaterfallMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;

  const { processedData: __data, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const yDomainMax = yDomain[1];
  const formatValue = React.useMemo(() => createValueFormatter(yDomainMax), [yDomainMax]);
  const formatSigned = React.useMemo(() => createValueFormatter(yDomainMax, { showSign: true }), [yDomainMax]);

  const { isVisible, toggleSeries } = useSeriesToggle(legendKeys);
  const { chartWidth, chartHeight } = useChartLegend({ width, height, position: 'top' });
  const { margin, axis, grid, connector } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<WaterfallTooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand({ domain: xDomain, range: [0, innerWidth], padding: 0.25 });
  const yScale = scaleLinear({ domain: yDomain, range: [innerHeight, 0], nice: true });
  const barWidth = xScale.bandwidth();

  // Determine total for percentage calculation
  const totalItem = __data.find(d => d.isTotal && d === __data[__data.length - 1]);
  const grandTotal = totalItem ? totalItem.end : __data[__data.length - 1]?.end ?? 1;

  function getBarFill(d: ProcessedAttributionDatum): string {
    if (d.isTotal) return mergedStyles.totalBar.fill;
    return d.value >= 0 ? mergedStyles.positiveBar.fill : mergedStyles.negativeBar.fill;
  }

  function getBarType(d: ProcessedAttributionDatum): WaterfallTooltipData['type'] {
    if (d.isTotal) return 'total';
    return d.value >= 0 ? 'positive' : 'negative';
  }

  function shouldShowBar(d: ProcessedAttributionDatum): boolean {
    const type = getBarType(d);
    return isVisible(type);
  }

  const legendItems: LegendItem[] = [
    { key: 'positive', label: mergedStyles.series.positive.label, color: mergedStyles.series.positive.color },
    { key: 'negative', label: mergedStyles.series.negative.label, color: mergedStyles.series.negative.color },
    { key: 'total', label: mergedStyles.series.total.label, color: mergedStyles.series.total.color },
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
        tickFormatY={formatValue as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
        {/* Connector lines */}
        {__data.slice(0, -1).map((d, i) => {
          const next = __data[i + 1];
          if (!shouldShowBar(d) || !shouldShowBar(next)) return null;
          const x1 = (xScale(d.channel) ?? 0) + barWidth;
          const x2 = xScale(next.channel) ?? 0;
          const y = yScale(d.end);
          return (
            <line
              key={`connector-${uid}-${i}`}
              x1={x1} y1={y} x2={x2} y2={y}
              stroke={connector.stroke}
              strokeWidth={connector.strokeWidth}
              strokeDasharray={connector.strokeDasharray}
            />
          );
        })}

        {/* Bars */}
        {__data.map((d, i) => {
          if (!shouldShowBar(d)) return null;
          const x = xScale(d.channel) ?? 0;
          const yTop = yScale(Math.max(d.start, d.end));
          const yBottom = yScale(Math.min(d.start, d.end));
          const barHeight = Math.max(yBottom - yTop, 1);
          const isHovered = hoveredIndex === i;
          const fill = getBarFill(d);
          const baseline = (!d.isTotal && d.value < 0) ? 'top' : 'bottom';
          const pctOfTotal = grandTotal > 0 ? Math.round((Math.abs(d.value) / grandTotal) * 1000) / 10 : 0;

          const labelY = (!d.isTotal && d.value < 0) ? yBottom + 14 : yTop - 6;

          return (
            <React.Fragment key={`bar-${uid}-${i}`}>
              <AnimatedElement
                animate={animate}
                element="rect"
                x={x}
                y={yTop}
                width={barWidth}
                height={barHeight}
                rx={mergedStyles.barRadius}
                fill={fill}
                opacity={isHovered ? 1 : mergedStyles.barOpacity}
                variants={barVariants}
                custom={[i, baseline]}
                onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                  handleMouseMove(e, i, {
                    channel: d.channel,
                    value: d.value,
                    runningTotal: d.end,
                    pctOfTotal,
                    type: getBarType(d),
                  })
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: 'pointer' }}
              />
              {/* Value label */}
              <text
                x={x + barWidth / 2}
                y={labelY}
                textAnchor="middle"
                fill={mergedStyles.label.fill}
                fontSize={mergedStyles.label.fontSize}
                fontFamily={mergedStyles.label.fontFamily}
                fontWeight={500}
              >
                {d.isTotal ? formatValue(d.value) : formatSigned(d.value)}
              </text>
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
              if (typeof v === 'string') {
                const bandX = xScale(v);
                return bandX != null ? bandX + barWidth / 2 : null;
              }
              return null;
            },
            resolveY: (v) => yScale(Number(v)) ?? null,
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{td.channel}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
              <span>Value:</span>
              <strong style={{ color: td.type === 'negative' ? tokens.colors.series.red : td.type === 'positive' ? tokens.colors.series.green : tokens.colors.series.blue }}>
                {td.type === 'total' ? formatValue(td.value) : formatSigned(td.value)}
              </strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
              <span>Running Total:</span>
              <strong>{formatValue(td.runningTotal)}</strong>
            </div>
            {td.type !== 'total' && (
              <div style={{ fontSize: 11, color: tokens.colors.textMuted, marginTop: 2 }}>
                {td.pctOfTotal}% of total
              </div>
            )}
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
