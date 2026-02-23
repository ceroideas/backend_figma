import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, CartesianFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { createValueFormatter } from '@core/utils';
import { resolveData } from './WaterfallChart.data';
import type { ProcessedWaterfallDatum } from './WaterfallChart.data';
import { createWaterfallStyles } from './WaterfallChart.styles';
import { createWaterfallChartMotion, barVariants as __barVariants_default } from './WaterfallChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

function getBarColor(d: { value: number; isTotal?: boolean }, styles: ReturnType<typeof createWaterfallStyles>): string {
  if (d.isTotal) return styles.bar.totalColor;
  return d.value >= 0 ? styles.bar.positiveColor : styles.bar.negativeColor;
}

function getBarColorBright(d: { value: number; isTotal?: boolean }, styles: ReturnType<typeof createWaterfallStyles>): string {
  if (d.isTotal) return styles.bar.totalColor;
  return d.value >= 0 ? styles.bar.positiveColor : styles.bar.negativeColor;
}

interface WaterfallTooltipData {
  label: string;
  value: number;
  cumulativeTotal: number;
  type: 'increase' | 'decrease' | 'total';
}

export function WaterfallChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createWaterfallStyles,
    createMotion: createWaterfallChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const { processedData: __data, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const yDomainMax = yDomain[1];
  const fmtAxis = React.useMemo(() => createValueFormatter(yDomainMax, { prefix: '$' }), [yDomainMax]);
  const fmtSigned = React.useMemo(() => createValueFormatter(yDomainMax, { prefix: '$', showSign: true }), [yDomainMax]);
  const { margin, axis, grid, bar, connector, label } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<WaterfallTooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  // Truncate long x-axis labels for readability
  const truncateLabel = React.useCallback((v: unknown) => {
    const s = String(v);
    return s.length > 14 ? s.slice(0, 13) + '\u2026' : s;
  }, []);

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

  // Legend entries
  const legendEntries = [
    { label: 'Increase', color: mergedStyles.bar.positiveColor },
    { label: 'Decrease', color: mergedStyles.bar.negativeColor },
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
        tickFormatX={truncateLabel}
        tickFormatY={fmtAxis as (v: unknown) => string}
        tickLabelAngle={-35}
        onLabelTooltip={onLabelTooltip}
      >
        {/* Legend at top-right */}
        <Group left={innerWidth - 220} top={-10}>
          {legendEntries.map((entry, i) => (
            <g key={`legend-${uid}-${i}`} transform={`translate(${i * 80}, 0)`}>
              <rect
                x={0}
                y={-4}
                width={10}
                height={10}
                rx={2}
                fill={entry.color}
              />
              <text
                x={14}
                y={5}
                fontSize={11}
                fontFamily="'Inter', sans-serif"
                fill={tokens.colors.textSecondary}
              >
                {entry.label}
              </text>
            </g>
          ))}
        </Group>

          {/* Connector lines between bars */}
          {__data.slice(0, -1).map((d, i) => {
            const next = __data[i + 1];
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
          {__data.map((d, i) => {
            const x = xScale(d.label) ?? 0;
            const yTop = yScale(Math.max(d.start, d.end));
            const yBottom = yScale(Math.min(d.start, d.end));
            const barHeight = Math.max(yBottom - yTop, 1);
            const isHovered = hoveredIndex === i;
            const fill = isHovered ? getBarColorBright(d, mergedStyles) : getBarColor(d, mergedStyles);
            const opacity = isHovered ? 1 : bar.barOpacity;

            // Determine baseline for animation: negative changes grow from top, rest from bottom
            const baseline = (!d.isTotal && d.value < 0) ? 'top' : 'bottom';

            // Value label position
            const isNegative = !d.isTotal && d.value < 0;
            const labelY = isNegative ? yBottom + 14 : yTop - 6;
            const displayValue = d.isTotal ? fmtSigned(d.value).replace('+', '') : fmtSigned(d.value);

            const type: WaterfallTooltipData['type'] = d.isTotal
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
                      cumulativeTotal: d.end,
                      type,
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
                >
                  {displayValue}
                </text>
              </React.Fragment>
            );
          })}

          {/* Annotations */}
          {(() => {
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
              reverseX: (px) => {
                let closest = xDomain[0];
                let minDist = Infinity;
                for (const lbl of xDomain) {
                  const center = (xScale(lbl) ?? 0) + barWidth / 2;
                  const dist = Math.abs(px - center);
                  if (dist < minDist) { minDist = dist; closest = lbl; }
                }
                return closest;
              },
              reverseY: (px) => yScale.invert(px),
            };
            return (
              <AnnotationLayer
                annotations={annotations ?? []}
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
            <div>
              Value: {fmtSigned(data.value)}
              {data.type !== 'total' && (
                <span style={{ marginLeft: 6, color: data.type === 'increase' ? tokens.colors.positive : tokens.colors.negative }}>
                  ({data.type === 'increase' ? 'Increase' : 'Decrease'})
                </span>
              )}
            </div>
            <div>Cumulative: {fmtSigned(data.cumulativeTotal).replace('+', '')}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
