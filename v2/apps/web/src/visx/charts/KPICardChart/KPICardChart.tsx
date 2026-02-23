import React from 'react';
import { scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { LinePath } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { formatCompact } from '@core/utils';
import { isPositiveDelta, resolveData } from './KPICardChart.data';
import type { KPIDatum } from './KPICardChart.data';
import { createKPICardStyles } from './KPICardChart.styles';
import { createKPICardChartMotion, cardVariants as __cardVariants_default, sparklineVariants as __sparklineVariants_default, valueVariants as __valueVariants_default } from './KPICardChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

function DeltaBadge({
  kpi,
  x,
  y,
  styles,
}: {
  kpi: KPIDatum;
  x: number;
  y: number;
  styles: ReturnType<typeof createKPICardStyles>;
}) {
  const positive = isPositiveDelta(kpi);
  const color = positive ? styles.delta.positive : styles.delta.negative;
  const arrow = kpi.changePct >= 0 ? '\u2191' : '\u2193';
  const pct = Math.abs(kpi.changePct);
  const text = `${arrow} ${pct > 100 ? formatCompact(pct) : pct.toFixed(1)}%`;

  return (
    <text
      x={x}
      y={y}
      fill={color}
      fontSize={styles.delta.fontSize}
      fontFamily={styles.delta.fontFamily}
      fontWeight={styles.delta.fontWeight}
    >
      {text}
    </text>
  );
}

export function KPICardChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createKPICardStyles,
    createMotion: createKPICardChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const cardVariants = (motionResult?.cardVariants ?? __cardVariants_default) as typeof __cardVariants_default;
  const sparklineVariants = (motionResult?.sparklineVariants ?? __sparklineVariants_default) as typeof __sparklineVariants_default;
  const valueVariants = (motionResult?.valueVariants ?? __valueVariants_default) as typeof __valueVariants_default;

  const { kpiData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<KPIDatum>();

  const { margin, card, kpiValue, kpiLabel, sparkline, targetBar } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const cols = 2;
  const rows = Math.ceil(__data.length / cols);
  const gap = 10;
  const cardW = (innerWidth - gap * (cols - 1)) / cols;
  const cardH = (innerHeight - gap * (rows - 1)) / rows;
  const pad = card.padding;

  // Sparkline dimensions within each card
  const sparkW = cardW - pad * 2;
  const sparkH = Math.min(32, cardH * 0.25);

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {__data.map((kpi, i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const cx = col * (cardW + gap);
            const cy = row * (cardH + gap);

            // Sparkline scales
            const xScale = scaleLinear({
              domain: [0, kpi.sparkline.length - 1],
              range: [0, sparkW],
            });
            const yMin = Math.min(...kpi.sparkline);
            const yMax = Math.max(...kpi.sparkline);
            const yPad = (yMax - yMin) * 0.1 || 1;
            const yScale = scaleLinear({
              domain: [yMin - yPad, yMax + yPad],
              range: [sparkH, 0],
            });

            // Target progress
            const hasTarget = kpi.target > 0;
            const targetProgress = hasTarget ? Math.min(kpi.rawValue / kpi.target, 1) : 0;
            const trackWidth = sparkW;
            const hasSparkline = kpi.sparkline.length > 1;

            const sparklineData = kpi.sparkline.map((v, idx) => ({ x: idx, y: v }));

            return (
              <g
                key={`kpi-${uid}-${i}`}
                onMouseMove={(e: React.MouseEvent<SVGGElement>) =>
                  handleMouseMove(e, i, kpi)
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: 'pointer' }}
              >
                {/* Card background */}
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={cx}
                  y={cy}
                  width={cardW}
                  height={cardH}
                  rx={card.rx}
                  fill={card.bg}
                  stroke={card.stroke}
                  strokeWidth={card.strokeWidth}
                  variants={cardVariants}
                  custom={i}
                />

                {/* Card content */}
                <Group left={cx + pad} top={cy + pad}>
                  {/* KPI label */}
                  <AnimatedElement
                    animate={animate}
                    element="text"
                    x={0}
                    y={0}
                    dominantBaseline="hanging"
                    fill={kpiLabel.fill}
                    fontSize={kpiLabel.fontSize}
                    fontFamily={kpiLabel.fontFamily}
                    fontWeight={kpiLabel.fontWeight}
                    variants={valueVariants}
                    custom={i}
                  >
                    {kpi.label}
                  </AnimatedElement>

                  {/* Big value */}
                  <AnimatedElement
                    animate={animate}
                    element="text"
                    x={0}
                    y={18}
                    dominantBaseline="hanging"
                    fill={kpiValue.fill}
                    fontSize={kpiValue.fontSize}
                    fontFamily={kpiValue.fontFamily}
                    fontWeight={kpiValue.fontWeight}
                    variants={valueVariants}
                    custom={i}
                  >
                    {kpi.value}
                  </AnimatedElement>

                  {/* Delta badge */}
                  <DeltaBadge kpi={kpi} x={sparkW - 36} y={28} styles={mergedStyles} />

                  {/* Sparkline */}
                  {hasSparkline && (
                    <Group top={cardH - pad * 2 - sparkH - (hasTarget ? targetBar.height + 12 : 4)}>
                      <AnimatedElement
                        animate={animate}
                        element="g"
                        variants={sparklineVariants}
                        custom={i}
                      >
                        <LinePath
                          data={sparklineData}
                          x={(d) => xScale(d.x)}
                          y={(d) => yScale(d.y)}
                          curve={curveMonotoneX}
                          stroke={sparkline.stroke}
                          strokeWidth={sparkline.strokeWidth}
                          strokeOpacity={sparkline.opacity}
                        />
                      </AnimatedElement>
                    </Group>
                  )}

                  {/* Target progress bar */}
                  {hasTarget && (
                    <Group top={cardH - pad * 2 - targetBar.height - 2}>
                      <rect
                        x={0}
                        y={0}
                        width={trackWidth}
                        height={targetBar.height}
                        rx={targetBar.rx}
                        fill={targetBar.trackFill}
                      />
                      <AnimatedElement
                        animate={animate}
                        element="rect"
                        x={0}
                        y={0}
                        width={trackWidth * targetProgress}
                        height={targetBar.height}
                        rx={targetBar.rx}
                        fill={targetBar.progressFill}
                        transition={{ delay: 0.4 + i * 0.1, duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
                      />
                    </Group>
                  )}
                </Group>
              </g>
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                if (typeof v === 'number') {
                  // Map card index (0-based) to card center x
                  const col = v % cols;
                  return col * (cardW + gap) + cardW / 2;
                }
                return null;
              },
              resolveY: (v) => {
                // Map row index to card center y
                const row = Math.floor(v / cols);
                return row * (cardH + gap) + cardH / 2;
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
        </Group>
      </svg>
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
            <div>{data.value}</div>
            <div style={{ fontSize: 11, marginTop: 2 }}>
              {isPositiveDelta(data) ? '\u2191' : '\u2193'} {Math.abs(data.changePct) > 100 ? formatCompact(Math.abs(data.changePct)) : Math.abs(data.changePct).toFixed(1)}% change
            </div>
            <div style={{ fontSize: 11, color: tokens.colors.textMuted }}>
              Target: {data.target.toLocaleString()}
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
