import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, CartesianFrame } from '@core/components';
import { AnimatedElement } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { irr, resolveData } from './CashFlowTimelineChart.data';
import type { CashFlowDatum } from './CashFlowTimelineChart.data';
import { createCashFlowTimelineStyles } from './CashFlowTimelineChart.styles';
import { createCashFlowTimelineChartMotion, barVariants as __barVariants_default, labelVariants as __labelVariants_default, annotationVariants as __annotationVariants_default } from './CashFlowTimelineChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

function formatDollar(v: number): string {
  const abs = Math.abs(v);
  if (abs >= 1000000) return `$${(v / 1000000).toFixed(1)}M`;
  if (abs >= 1000) return `$${(v / 1000).toFixed(0)}K`;
  return `$${v}`;
}

interface CashFlowTooltipData {
  label: string;
  cashFlow: number;
  discountedCF: number;
  cumulativeNPV: number;
}

export function CashFlowTimelineChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createCashFlowTimelineStyles,
    createMotion: createCashFlowTimelineChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const labelVariants = (motionResult?.labelVariants ?? __labelVariants_default) as typeof __labelVariants_default;
  const annotationVariants = (motionResult?.annotationVariants ?? __annotationVariants_default) as typeof __annotationVariants_default;

  const { cashFlowData: __data, totalNPV, npvBreakevenYear, xDomain, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, bar, zeroLine, breakevenLine, npvAnnotation, npvSubtext, valueLabel } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<CashFlowTooltipData>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand({
    domain: xDomain,
    range: [0, innerWidth],
    padding: 0.2,
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const barWidth = xScale.bandwidth();
  const zeroY = yScale(0);

  // Opacity decreases for later years to show discounting
  function getBarOpacity(year: number): number {
    return Math.max(0.4, bar.barOpacity - year * 0.04);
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
        tickFormatX={((v: unknown) => String(v).replace('Year ', 'Y')) as (v: unknown) => string}
        tickFormatY={((v: unknown) => {
          const num = Number(v);
          if (Math.abs(num) >= 1000000) return `$${(num / 1000000).toFixed(0)}M`;
          if (Math.abs(num) >= 1000) return `$${(num / 1000).toFixed(0)}K`;
          return `$${num}`;
        }) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
        {/* NPV annotation in top-right corner */}
        <Group left={innerWidth - 10} top={4}>
          <AnimatedElement
            animate={animate}
            element="g"
            variants={annotationVariants}
          >
            <text
              x={0}
              y={0}
              textAnchor="end"
              fill={npvAnnotation.fill}
              fontSize={npvAnnotation.fontSize}
              fontFamily={npvAnnotation.fontFamily}
              fontWeight={npvAnnotation.fontWeight}
            >
              NPV: {formatDollar(totalNPV)}
            </text>
            <text
              x={0}
              y={16}
              textAnchor="end"
              fill={npvSubtext.fill}
              fontSize={npvSubtext.fontSize}
              fontFamily={npvSubtext.fontFamily}
              fontWeight={npvSubtext.fontWeight}
            >
              IRR: {(irr * 100).toFixed(1)}%
            </text>
          </AnimatedElement>
        </Group>

          {/* Zero line */}
          <line
            x1={0}
            y1={zeroY}
            x2={innerWidth}
            y2={zeroY}
            stroke={zeroLine.stroke}
            strokeWidth={zeroLine.strokeWidth}
          />

          {/* NPV breakeven dashed line */}
          {npvBreakevenYear < 10 && (
            <line
              x1={(xScale(`Year ${npvBreakevenYear}`) ?? 0) + barWidth / 2}
              y1={0}
              x2={(xScale(`Year ${npvBreakevenYear}`) ?? 0) + barWidth / 2}
              y2={innerHeight}
              stroke={breakevenLine.stroke}
              strokeWidth={breakevenLine.strokeWidth}
              strokeDasharray={breakevenLine.strokeDasharray}
            />
          )}

          {/* Bars */}
          {__data.map((d, i) => {
            const label = `Year ${d.year}`;
            const x = xScale(label) ?? 0;
            const isPositive = d.cashFlow >= 0;
            const fill = isPositive ? bar.positiveColor : bar.negativeColor;
            const opacity = getBarOpacity(d.year);

            const yTop = isPositive ? yScale(d.cashFlow) : zeroY;
            const yBot = isPositive ? zeroY : yScale(d.cashFlow);
            const barHeight = Math.max(Math.abs(yBot - yTop), 1);

            const transformOrigin = `${x + barWidth / 2}px ${zeroY}px`;

            const valueLabelY = isPositive ? yTop - 5 : yBot + 12;

            return (
              <React.Fragment key={`bar-${uid}-${i}`}>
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
                  custom={i}
                  style={{ transformOrigin, cursor: 'pointer' }}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, {
                      label,
                      cashFlow: d.cashFlow,
                      discountedCF: d.discountedCF,
                      cumulativeNPV: d.cumulativeNPV,
                    })
                  }
                  onMouseLeave={handleMouseLeave}
                />

                {/* Value label */}
                <AnimatedElement
                  animate={animate}
                  element="text"
                  x={x + barWidth / 2}
                  y={valueLabelY}
                  textAnchor="middle"
                  fill={valueLabel.fill}
                  fontSize={valueLabel.fontSize}
                  fontFamily={valueLabel.fontFamily}
                  fontWeight={valueLabel.fontWeight}
                  variants={labelVariants}
                  custom={i}
                  pointerEvents="none"
                >
                  {formatDollar(d.cashFlow)}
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
            <div>Cash Flow: {formatDollar(data.cashFlow)}</div>
            <div>Discounted: {formatDollar(data.discountedCF)}</div>
            <div>Cumulative NPV: {formatDollar(data.cumulativeNPV)}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
