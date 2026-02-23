import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, CartesianFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { resolveData, fmtK } from './MRRWaterfallChart.data';
import { createMRRWaterfallStyles } from './MRRWaterfallChart.styles';
import { createMRRWaterfallChartMotion, barVariants as __barVariants_default } from './MRRWaterfallChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface MRRTooltipData {
  label: string;
  value: number;
  growthPct: number;
  cumulativeTotal: number;
  type: 'increase' | 'decrease' | 'total';
}

function getBarColor(d: { value: number; isTotal?: boolean }, styles: ReturnType<typeof createMRRWaterfallStyles>): string {
  if (d.isTotal) return styles.bar.totalColor;
  return d.value >= 0 ? styles.bar.positiveColor : styles.bar.negativeColor;
}

function getBarColorBright(d: { value: number; isTotal?: boolean }, styles: ReturnType<typeof createMRRWaterfallStyles>): string {
  if (d.isTotal) return styles.bar.totalColor;
  return d.value >= 0 ? styles.bar.positiveColor : styles.bar.negativeColor;
}

export function MRRWaterfallChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createMRRWaterfallStyles,
    createMotion: createMRRWaterfallChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const { processedData, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, bar, connector, label } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<MRRTooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand({
    domain: xDomain,
    range: [0, innerWidth],
    padding: 0.25,
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const barWidth = xScale.bandwidth();

  const legendEntries = [
    { label: 'Growth', color: mergedStyles.bar.positiveColor },
    { label: 'Decline', color: mergedStyles.bar.negativeColor },
    { label: 'Total', color: mergedStyles.bar.totalColor },
  ];

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width}
        height={height}
        margin={margin}
        xScale={xScale}
        yScale={yScale}
        axis={axis}
        grid={grid}
        useSmartAxis
        tickFormatY={((v: unknown) => `$${Math.round(Number(v) / 1000)}K`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
        {/* Legend at top-right */}
        <Group left={innerWidth - 220} top={-10}>
          {legendEntries.map((entry, i) => (
            <g key={`legend-${uid}-${i}`} transform={`translate(${i * 80}, 0)`}>
              <rect x={0} y={-4} width={10} height={10} rx={2} fill={entry.color} />
              <text
                x={14}
                y={5}
                fontSize={11}
                fontFamily={label.fontFamily}
                fill={label.labelColor}
              >
                {entry.label}
              </text>
            </g>
          ))}
        </Group>

          {/* Connector lines between bars */}
          {processedData.slice(0, -1).map((d, i) => {
            const next = processedData[i + 1];
            const x1 = (xScale(d.label) ?? 0) + barWidth;
            const x2 = xScale(next.label) ?? 0;
            const y = yScale(d.end);

            return (
              <line
                key={`connector-${uid}-${i}`}
                x1={x1}
                y1={y}
                x2={x2}
                y2={y}
                stroke={connector.stroke}
                strokeWidth={connector.strokeWidth}
                strokeDasharray={connector.strokeDasharray}
              />
            );
          })}

          {/* Bars */}
          {processedData.map((d, i) => {
            const x = xScale(d.label) ?? 0;
            const yTop = yScale(Math.max(d.start, d.end));
            const yBottom = d.isTotal ? innerHeight : yScale(Math.min(d.start, d.end));
            const barHeight = Math.max(yBottom - yTop, 1);
            const isHovered = hoveredIndex === i;
            const fill = isHovered ? getBarColorBright(d, mergedStyles) : getBarColor(d, mergedStyles);
            const opacity = isHovered ? 1 : bar.barOpacity;
            const baseline = (!d.isTotal && d.value < 0) ? 'top' : 'bottom';

            const isNegative = !d.isTotal && d.value < 0;
            const labelY = isNegative ? yBottom + 14 : yTop - 6;
            const displayValue = d.isTotal ? fmtK(d.value).replace('+', '') : fmtK(d.value);

            const showPct = !d.isTotal || d.label === 'Ending MRR';
            const pctY = isNegative ? yBottom + 26 : yTop - 18;
            const pctText = d.growthPct > 0 ? `+${d.growthPct}%` : `${d.growthPct}%`;

            const tooltipType: MRRTooltipData['type'] = d.isTotal
              ? 'total'
              : d.value >= 0
                ? 'increase'
                : 'decrease';

            return (
              <React.Fragment key={`bar-group-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={x}
                  y={yTop}
                  width={barWidth}
                  height={barHeight}
                  rx={bar.barRadius}
                  fill={fill}
                  opacity={opacity}
                  variants={barVariants}
                  custom={[i, baseline]}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, {
                      label: d.label,
                      value: d.value,
                      growthPct: d.growthPct,
                      cumulativeTotal: d.end,
                      type: tooltipType,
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
                  fill={label.valueColor}
                  fontSize={label.fontSize}
                  fontFamily={label.fontFamily}
                  fontWeight={500}
                  pointerEvents="none"
                >
                  {displayValue}
                </text>

                {/* Percentage label */}
                {showPct && d.growthPct !== 0 && (
                  <text
                    x={x + barWidth / 2}
                    y={pctY}
                    textAnchor="middle"
                    fill={label.pctColor}
                    fontSize={label.pctFontSize}
                    fontFamily={label.fontFamily}
                    fontWeight={400}
                    pointerEvents="none"
                  >
                    {pctText}
                  </text>
                )}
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
              resolveY: (v) => yScale(v) ?? null,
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
            <div style={{ fontWeight: 600 }}>{data.label}</div>
            <div>
              Amount: {fmtK(data.value).replace('+', data.value > 0 ? '+' : '')}
              {data.type !== 'total' && (
                <span style={{ marginLeft: 6, color: data.type === 'increase' ? tokens.colors.positive : tokens.colors.negative }}>
                  ({data.type === 'increase' ? 'Growth' : 'Decline'})
                </span>
              )}
            </div>
            {data.growthPct !== 0 && (
              <div>Growth: {data.growthPct > 0 ? '+' : ''}{data.growthPct}%</div>
            )}
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
