import React from 'react';
import { scaleLinear, scaleBand } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import {
  resolveData,
  getFactor,
  getContribution,
  formatBps,
} from './FactorAttributionChart.data';
import { createFactorAttributionStyles } from './FactorAttributionChart.styles';
import { createFactorAttributionChartMotion, barVariants as __barVariants_default, labelVariants as __labelVariants_default } from './FactorAttributionChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function FactorAttributionChart({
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
    createStyles: createFactorAttributionStyles,
    createMotion: createFactorAttributionChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;

  const { allData, xDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ factor: string; contribution: number; isTotal: boolean }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const { margin, axis, grid, factorColors, totalBar, barRadius, zeroLine, valueLabel, factorLabel } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({
    domain: xDomain,
    range: [0, innerWidth],
    nice: true,
  });

  const yScale = scaleBand({
    domain: allData.map(getFactor),
    range: [0, innerHeight],
    padding: 0.25,
  });

  const zeroX = xScale(0) ?? 0;

  const formatAxis = (v: number | { valueOf(): number }) => {
    const n = typeof v === 'number' ? v : Number(v.valueOf());
    return formatBps(n);
  };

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
        showGridColumns
        numTicksX={6}
        tickFormatX={formatAxis as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
          {/* Zero reference line */}
          <line
            x1={zeroX}
            y1={0}
            x2={zeroX}
            y2={innerHeight}
            stroke={zeroLine.stroke}
            strokeWidth={zeroLine.strokeWidth}
          />

          {/* Bars */}
          {allData.map((d, i) => {
            const factor = getFactor(d);
            const contribution = getContribution(d);
            const barY = yScale(factor) ?? 0;
            const barH = yScale.bandwidth();
            const isPositive = contribution >= 0;
            const barX = isPositive ? zeroX : xScale(contribution) ?? 0;
            const barW = Math.abs((xScale(contribution) ?? 0) - zeroX);

            let fill: string;
            if (d.isTotal) {
              fill = totalBar.fill;
            } else {
              fill = factorColors[i % factorColors.length];
            }

            const labelX = isPositive ? barX + barW + 6 : barX - 6;
            const labelAnchor = isPositive ? 'start' : 'end';

            return (
              <React.Fragment key={`factor-${uid}-${i}`}>
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={barX}
                  y={barY}
                  width={barW}
                  height={barH}
                  rx={barRadius}
                  fill={fill}
                  fillOpacity={d.isTotal ? totalBar.fillOpacity : 0.8}
                  stroke={d.isTotal ? totalBar.stroke : 'none'}
                  strokeWidth={d.isTotal ? totalBar.strokeWidth : 0}
                  variants={barVariants}
                  custom={i}
                  style={{ transformOrigin: `${zeroX}px center`, cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, { factor, contribution, isTotal: !!d.isTotal })
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Factor label on left */}
                <text
                  x={-8}
                  y={barY + barH / 2}
                  textAnchor="end"
                  dominantBaseline="central"
                  fill={factorLabel.fill}
                  fontSize={factorLabel.fontSize}
                  fontFamily={factorLabel.fontFamily}
                  fontWeight={d.isTotal ? 700 : factorLabel.fontWeight}
                >
                  {factor}
                </text>

                {/* Value label on right of bar */}
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={labelX}
                  y={barY + barH / 2}
                  textAnchor={labelAnchor}
                  dominantBaseline="central"
                  fill={valueLabel.fill}
                  fontSize={valueLabel.fontSize}
                  fontFamily={valueLabel.fontFamily}
                  fontWeight={d.isTotal ? 700 : valueLabel.fontWeight}
                  variants={labelVariants}
                  custom={i}
                >
                  {formatBps(contribution)}
                </AnimatedElement>
              </React.Fragment>
            );
          })}

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const bandwidth = yScale.bandwidth();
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
                  const pos = yScale(v);
                  return pos != null ? pos + bandwidth / 2 : null;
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.factor}</div>
            <div style={{ color: data.contribution >= 0 ? tokens.colors.positive : tokens.colors.negative }}>
              {formatBps(data.contribution)}
            </div>
            {data.isTotal && <div style={{ fontSize: 10, color: tokens.colors.textMuted, marginTop: 2 }}>Net total</div>}
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
