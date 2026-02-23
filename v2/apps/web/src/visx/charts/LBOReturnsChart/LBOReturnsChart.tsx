import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, CartesianFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { resolveData } from './LBOReturnsChart.data';
import type { ProcessedLBODatum } from './LBOReturnsChart.data';
import { createLBOReturnsStyles } from './LBOReturnsChart.styles';
import { createLBOReturnsChartMotion, barVariants as __barVariants_default } from './LBOReturnsChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

function formatValue(value: number): string {
  if (value >= 1000) return `$${(value / 1000).toFixed(1)}B`;
  return `$${value}M`;
}

export function LBOReturnsChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createLBOReturnsStyles,
    createMotion: createLBOReturnsChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const { processedData, xDomain, yDomain, irr, moic } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, bar, connector, label, annotation } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ label: string; value: number; isTotal?: boolean }>();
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

  function getBarColor(d: { value: number; isTotal?: boolean }): string {
    if (d.isTotal) return bar.totalColor;
    return d.value >= 0 ? bar.positiveColor : bar.negativeColor;
  }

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
        tickFormatY={((v: unknown) => `$${Math.round(Number(v) / 1000)}B`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
        {/* IRR / MOIC annotation */}
        <Group left={innerWidth - 160} top={-10}>
          <text
            fontSize={annotation.fontSize}
            fontFamily={annotation.fontFamily}
            fill={annotation.color}
          >
            <tspan fontWeight={600} fill={annotation.boldColor}>IRR: {irr}%</tspan>
            <tspan dx={12}>MOIC: {moic}x</tspan>
          </text>
        </Group>

          {/* Connector lines */}
          {processedData.slice(0, -1).map((d: ProcessedLBODatum, i: number) => {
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
          {processedData.map((d: ProcessedLBODatum, i: number) => {
            const x = xScale(d.label) ?? 0;
            const yTop = yScale(Math.max(d.start, d.end));
            const yBottom = yScale(Math.min(d.start, d.end));
            const barHeight = Math.max(yBottom - yTop, 1);
            const fill = getBarColor(d);
            const displayValue = formatValue(d.isTotal ? d.value : Math.abs(d.value));
            const isHovered = hoveredIndex === i;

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
                    handleMouseMove(e, i, { label: d.label, value: d.value, isTotal: d.isTotal })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />

                {/* Value label */}
                <text
                  x={x + barWidth / 2}
                  y={yTop - 6}
                  textAnchor="middle"
                  fill={label.valueColor}
                  fontSize={label.fontSize}
                  fontFamily={label.fontFamily}
                  fontWeight={500}
                  pointerEvents="none"
                >
                  {d.isTotal ? displayValue : `+${displayValue}`}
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
            <div>{data.isTotal ? 'Total' : 'Contribution'}: {formatValue(data.value)}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
