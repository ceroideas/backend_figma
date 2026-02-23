import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { GridRows } from '@visx/grid';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { SmartAxisBottom, SmartAxisLeft, useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { InteractiveLegend } from '@core/components';
import { resolveData } from './SynergyBridgeChart.data';
import { createSynergyBridgeStyles } from './SynergyBridgeChart.styles';
import { createSynergyBridgeChartMotion, barVariants as __barVariants_default } from './SynergyBridgeChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

const SERIES_KEYS = ['standalone', 'synergy', 'cost', 'combined'] as const;
type SeriesKey = typeof SERIES_KEYS[number];

function formatValue(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1000) return `$${(abs / 1000).toFixed(1)}B`;
  return `$${abs}M`;
}

export function SynergyBridgeChart({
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
    createStyles: createSynergyBridgeStyles,
    createMotion: createSynergyBridgeChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;

  const { processedData, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, bar, connector, label } = mergedStyles;

  const { hiddenSeries, toggleSeries, isVisible } = useSeriesToggle(SERIES_KEYS as unknown as string[]);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'top' });

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ name: string; value: number; type: string; npv?: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const visibleData = processedData.filter((d) => isVisible(d.type));

  const xScale = scaleBand({
    domain: visibleData.map((d) => d.label),
    range: [0, innerWidth],
    padding: 0.2,
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const barWidth = xScale.bandwidth();

  function getBarColor(type: string): string {
    switch (type) {
      case 'synergy': return bar.synergyColor;
      case 'cost': return bar.costColor;
      case 'combined': return bar.combinedColor;
      default: return bar.standaloneColor;
    }
  }

  const legendItems = [
    { key: 'standalone', label: 'Standalone', color: bar.standaloneColor },
    { key: 'synergy', label: 'Synergies', color: bar.synergyColor },
    { key: 'cost', label: 'Costs / Premium', color: bar.costColor },
    { key: 'combined', label: 'Combined', color: bar.combinedColor },
  ];

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <InteractiveLegend
        items={legendItems}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="square"
        position="top"
      />
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }} onTouchStart={markTouch}>
        <svg width={chartWidth} height={chartHeight} style={{ overflow: 'visible' }}>
          <Group left={margin.left} top={margin.top}>
            <GridRows
              scale={yScale}
              width={innerWidth}
              stroke={grid.stroke}
              strokeOpacity={grid.strokeOpacity}
              strokeDasharray={grid.strokeDasharray}
              numTicks={5}
            />

            {/* Connector lines */}
            {visibleData.slice(0, -1).map((d, i) => {
              const next = visibleData[i + 1];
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
            {visibleData.map((d, i) => {
              const x = xScale(d.label) ?? 0;
              const yTop = yScale(Math.max(d.start, d.end));
              const yBottom = yScale(Math.min(d.start, d.end));
              const barHeight = Math.max(yBottom - yTop, 1);
              const fill = getBarColor(d.type);
              const isNegative = !d.isTotal && d.value < 0;
              const isHovered = hoveredIndex === i;

              const prefix = d.isTotal ? '' : d.value > 0 ? '+' : '-';
              const displayValue = `${prefix}${formatValue(d.value)}`;
              const labelY = isNegative ? yBottom + 14 : yTop - 6;

              return (
                <React.Fragment key={`bar-${uid}-${i}`}>
                  <AnimatedElement
                    animate={animate}
                    element="rect"
                    x={x}
                    y={yTop}
                    width={barWidth}
                    height={barHeight}
                    rx={bar.borderRadius}
                    fill={fill}
                    opacity={isHovered ? 1 : bar.opacity}
                    variants={barVariants}
                    custom={i}
                    onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                      handleMouseMove(e, i, { name: d.label, value: d.value, type: d.type, npv: d.npv })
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

                  {/* NPV annotation for synergy bars */}
                  {d.npv != null && (
                    <text
                      x={x + barWidth / 2}
                      y={labelY - 14}
                      textAnchor="middle"
                      fill={label.npvColor}
                      fontSize={9}
                      fontFamily={label.fontFamily}
                      pointerEvents="none"
                    >
                      NPV: {formatValue(d.npv)}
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

            {/* X-axis baseline */}
            <line
              x1={0}
              y1={innerHeight}
              x2={innerWidth}
              y2={innerHeight}
              stroke={axis.baselineStroke}
              strokeWidth={axis.baselineWidth}
            />

            <SmartAxisBottom
              top={innerHeight}
              scale={xScale}
              innerWidth={innerWidth}
              innerHeight={innerHeight}
              stroke="transparent"
              tickStroke="transparent"
              tickLength={0}
              hideAxisLine
              hideTicks
              tickLabelProps={{
                fill: axis.tickLabelColor,
                fontSize: axis.tickLabelFontSize,
                fontFamily: axis.tickLabelFontFamily,
                textAnchor: 'middle' as const,
                dy: '0.75em',
              }}
              onLabelTooltip={onLabelTooltip}
            />

            <SmartAxisLeft
              scale={yScale}
              numTicks={5}
              marginLeft={margin.left}
              stroke={axis.stroke}
              tickStroke={axis.tickStroke}
              tickLength={axis.tickLength}
              hideAxisLine
              hideTicks
              tickFormat={(v) => {
                const n = Number(v);
                if (n >= 1000) return `$${(n / 1000).toFixed(0)}B`;
                return `$${n}M`;
              }}
              tickLabelProps={{
                fill: axis.tickLabelColor,
                fontSize: axis.tickLabelFontSize,
                fontFamily: axis.tickLabelFontFamily,
                textAnchor: 'end' as const,
                dx: '-0.5em',
                dy: '0.25em',
              }}
            />
          </Group>
        </svg>
        <AxisLabelTooltip tooltip={axisTooltip} />
        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.name}</div>
              <div>Type: {data.type}</div>
              <div>Value: {formatValue(data.value)}</div>
              {data.npv != null && <div>NPV: {formatValue(data.npv)}</div>}
            </>
          )}
        </ChartTooltip>
      </div>
    </div>
  );
}
