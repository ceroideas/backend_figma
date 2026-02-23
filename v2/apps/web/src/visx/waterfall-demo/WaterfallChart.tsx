import React, { useMemo, useState, useCallback } from 'react';
import { Group } from '@visx/group';
import { scaleBand, scaleLinear } from '@visx/scale';
import { AxisBottom, AxisLeft } from '@visx/axis';
import { GridRows } from '@visx/grid';
import { ParentSize } from '@visx/responsive';
import { useTooltip, useTooltipInPortal } from '@visx/tooltip';
import { motion } from 'framer-motion';
import { useTheme } from '@core/theme';
import { withAlpha } from '@core/theme/tokens';
import { getTooltipStyles } from '@core/theme/tooltipStyles';
import { ZoomControls } from '@core/components/zoom/ZoomControls';
import type { WaterfallStep } from './types';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface WaterfallChartProps {
  steps: WaterfallStep[];
  onBarClick?: (stepName: string) => void;
  height?: number;
}

// ---------------------------------------------------------------------------
// Tooltip types
// ---------------------------------------------------------------------------

interface TooltipData {
  label: string;
  value: string;
  sublabel?: string;
}

// ---------------------------------------------------------------------------
// Format helpers
// ---------------------------------------------------------------------------

function formatEuroK(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1000) return `${value < 0 ? '-' : ''}${(abs / 1000).toFixed(1)}k`;
  return `${value < 0 ? '-' : ''}${abs}`;
}

// ---------------------------------------------------------------------------
// Main chart
// ---------------------------------------------------------------------------

export function WaterfallChart({ steps: rawSteps, onBarClick, height: heightProp }: WaterfallChartProps) {
  // Filter out zero-value non-total steps (e.g. "untouched" category with 0 impact)
  const steps = useMemo(
    () => rawSteps.filter((s) => s.type === 'total' || s.value !== 0),
    [rawSteps],
  );
  const { tokens, chartTheme } = useTheme();
  const [yZoomLevel, setYZoomLevel] = useState(1);

  const isZoomed = yZoomLevel !== 1;
  const handleZoomIn = useCallback(() => setYZoomLevel(z => Math.min(z + 0.2, 3)), []);
  const handleZoomOut = useCallback(() => setYZoomLevel(z => Math.max(z - 0.2, 1)), []);
  const handleZoomReset = useCallback(() => setYZoomLevel(1), []);

  const margin = chartTheme.margin;

  const {
    tooltipData,
    tooltipLeft,
    tooltipTop,
    tooltipOpen,
    showTooltip,
    hideTooltip,
  } = useTooltip<TooltipData>();

  const { containerRef, TooltipInPortal } = useTooltipInPortal({
    detectBounds: true,
    scroll: true,
  });

  const tooltipStyle = getTooltipStyles(chartTheme);

  // Compute bar layout (base positions + running totals)
  const barData = useMemo(() => {
    let runningTotal = 0;
    return steps.map((step, i) => {
      let base: number;
      let barHeight: number;

      if (step.type === 'total') {
        base = 0;
        barHeight = step.value;
        runningTotal = step.value;
      } else {
        base = step.value >= 0 ? runningTotal : runningTotal + step.value;
        barHeight = Math.abs(step.value);
        runningTotal += step.value;
      }

      return {
        ...step,
        base,
        barHeight,
        runningTotal,
        index: i,
      };
    });
  }, [steps]);

  // Domain for Y axis with incremental zoom
  const yDomain = useMemo(() => {
    const allValues = barData.flatMap((d) => [d.base, d.base + d.barHeight]);
    const dataMin = Math.min(...allValues);
    const dataMax = Math.max(...allValues);
    const dataRange = dataMax - dataMin;
    const margin = dataRange * 0.08;

    if (yZoomLevel <= 1) {
      // Default: show data min/max with margin (focus on the data)
      return [dataMin - margin, dataMax + margin] as [number, number];
    }

    // Zoomed: tighten around data center by zoom factor
    const dataCenter = (dataMin + dataMax) / 2;
    const halfRange = dataRange / 2;
    const zoomedHalf = halfRange / yZoomLevel;
    const zoomPad = zoomedHalf * 0.06;
    return [dataCenter - zoomedHalf - zoomPad, dataCenter + zoomedHalf + zoomPad] as [number, number];
  }, [barData, yZoomLevel]);

  // Flat theme colors for bars (Economist style — no gradients)
  const fillIncrease = tokens.colors.positive;
  const fillDecrease = tokens.colors.negative;
  const fillTotal = tokens.colors.series.blue;

  const numericFont: React.CSSProperties = {
    fontFamily: tokens.fonts.ui,
    fontVariantNumeric: 'tabular-nums',
  };

  return (
    <div style={{ height: heightProp ?? 480, width: '100%', position: 'relative' }} ref={containerRef}>
      <ParentSize debounceTime={150}>
        {({ width, height }) => {
          if (width < 10 || height < 10) return null;

          const innerW = width - margin.left - margin.right;
          const innerH = height - margin.top - margin.bottom;

          const xScale = scaleBand({
            domain: steps.map((s) => s.name),
            range: [0, innerW],
            padding: 0.3,
          });

          const yScale = scaleLinear({
            domain: yDomain,
            range: [innerH, 0],
            nice: true,
          });

          const barWidth = xScale.bandwidth();

          return (
            <svg width={width} height={height}>
              <Group top={margin.top} left={margin.left}>
                {/* Grid */}
                <GridRows
                  scale={yScale}
                  width={innerW}
                  stroke={chartTheme.grid.stroke}
                  strokeDasharray={chartTheme.grid.strokeDasharray}
                  strokeOpacity={chartTheme.grid.strokeOpacity}
                />

                {/* Zero baseline */}
                {yDomain[0] < 0 && (
                  <line
                    x1={0}
                    x2={innerW}
                    y1={yScale(0)}
                    y2={yScale(0)}
                    stroke={chartTheme.axis.baselineStroke}
                    strokeWidth={chartTheme.axis.baselineWidth}
                  />
                )}

                {/* Connector lines (subtle) */}
                {barData.map((d, i) => {
                  if (i === barData.length - 1) return null;
                  const next = barData[i + 1];
                  const x1 = (xScale(d.name) ?? 0) + barWidth;
                  const x2 = xScale(next.name) ?? 0;
                  const y = yScale(d.runningTotal);
                  return (
                    <line
                      key={`conn-${i}`}
                      x1={x1}
                      x2={x2}
                      y1={y}
                      y2={y}
                      stroke={withAlpha(chartTheme.axis.baselineStroke, 0.35)}
                      strokeWidth={0.75}
                      strokeDasharray="2 2"
                    />
                  );
                })}

                {/* Animated bars — flat fills, no gradients */}
                {barData.map((d) => {
                  const fill =
                    d.type === 'total'
                      ? fillTotal
                      : d.type === 'increase'
                        ? fillIncrease
                        : fillDecrease;

                  const yPos = yScale(d.base + d.barHeight);
                  const barH = Math.abs(yScale(d.base) - yScale(d.base + d.barHeight));

                  return (
                    <motion.rect
                      key={d.name}
                      x={xScale(d.name) ?? 0}
                      width={barWidth}
                      fill={fill}
                      rx={0}
                      style={{ cursor: onBarClick && d.type !== 'total' ? 'pointer' : 'default' }}
                      initial={{ y: innerH, height: 0 }}
                      animate={{ y: yPos, height: barH }}
                      transition={{
                        type: 'spring',
                        stiffness: 120,
                        damping: 14,
                        delay: d.index * 0.06,
                      }}
                      onClick={
                        onBarClick && d.type !== 'total'
                          ? () => onBarClick(d.name)
                          : undefined
                      }
                      onMouseMove={(e: React.MouseEvent) => {
                        showTooltip({
                          tooltipData: {
                            label: d.name,
                            value: formatEuroK(d.value),
                            sublabel: `Total: ${formatEuroK(d.runningTotal)}`,
                          },
                          tooltipLeft: e.clientX,
                          tooltipTop: e.clientY,
                        });
                      }}
                      onMouseLeave={hideTooltip}
                    />
                  );
                })}

                {/* Value labels */}
                {barData.map((d) => {
                  const xPos = (xScale(d.name) ?? 0) + barWidth / 2;
                  const isNeg = d.value < 0;
                  const yBarTop = yScale(d.base + d.barHeight);
                  const yBarBottom = yScale(d.base);
                  const yLabel = isNeg ? yBarBottom + 14 : yBarTop - 6;

                  return (
                    <text
                      key={`label-${d.name}`}
                      x={xPos}
                      y={yLabel}
                      textAnchor="middle"
                      fontSize={10}
                      fontFamily={tokens.fonts.ui}
                      style={{ fontVariantNumeric: 'tabular-nums' }}
                      fontWeight={600}
                      fill={
                        d.type === 'total'
                          ? tokens.colors.series.blue
                          : d.type === 'increase'
                            ? tokens.colors.positive
                            : tokens.colors.negative
                      }
                    >
                      {formatEuroK(d.value)}
                    </text>
                  );
                })}

                {/* Y Axis */}
                <AxisLeft
                  scale={yScale}
                  numTicks={6}
                  tickLength={0}
                  stroke="transparent"
                  tickStroke="transparent"
                  tickLabelProps={() => ({
                    fill: chartTheme.axis.tickLabelColor,
                    fontSize: chartTheme.axis.tickLabelFontSize,
                    fontWeight: 500,
                    fontFamily: tokens.fonts.ui,
                    dx: -4,
                    dy: 3,
                    textAnchor: 'end' as const,
                  })}
                  tickFormat={(v) => formatEuroK(Number(v))}
                />

                {/* X Axis */}
                <AxisBottom
                  scale={xScale}
                  top={innerH}
                  tickLength={0}
                  stroke={chartTheme.axis.baselineStroke}
                  strokeWidth={chartTheme.axis.baselineWidth}
                  tickStroke="transparent"
                  tickLabelProps={() => ({
                    fill: chartTheme.axis.tickLabelColor,
                    fontSize: 9,
                    fontWeight: 500,
                    fontFamily: tokens.fonts.ui,
                    dy: 4,
                    textAnchor: 'middle' as const,
                  })}
                />
              </Group>
            </svg>
          );
        }}
      </ParentSize>

      {/* Zoom controls */}
      <ZoomControls
        isZoomed={isZoomed}
        onReset={handleZoomReset}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        marginBottom={chartTheme.margin.bottom}
        marginRight={chartTheme.margin.right}
      />

      {/* Tooltip */}
      {tooltipOpen && tooltipData && (
        <TooltipInPortal
          left={tooltipLeft}
          top={tooltipTop}
          style={{
            ...tooltipStyle,
            position: undefined,
          }}
        >
          <div
            style={{
              fontSize: 12,
              fontWeight: 600,
              fontFamily: tokens.fonts.ui,
              color: tokens.colors.textPrimary,
              marginBottom: 2,
            }}
          >
            {tooltipData.label}
          </div>
          <div
            style={{
              fontSize: 14,
              fontWeight: 700,
              ...numericFont,
              color: tokens.colors.series.teal,
            }}
          >
            {tooltipData.value}
          </div>
          {tooltipData.sublabel && (
            <div style={{ fontSize: 10, color: tokens.colors.textMuted, marginTop: 2 }}>
              {tooltipData.sublabel}
            </div>
          )}
        </TooltipInPortal>
      )}
    </div>
  );
}
