import React from 'react';
import { scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { simStats, resolveData } from './SimulationHistChart.data';
import { createSimulationHistStyles } from './SimulationHistChart.styles';
import { createSimulationHistChartMotion, barVariants as __barVariants_default, lineVariants as __lineVariants_default, statsVariants as __statsVariants_default, bandVariants as __bandVariants_default } from './SimulationHistChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function SimulationHistChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createSimulationHistStyles,
    createMotion: createSimulationHistChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const lineVariants = (motionResult?.lineVariants ?? __lineVariants_default) as typeof __lineVariants_default;
  const statsVariants = (motionResult?.statsVariants ?? __statsVariants_default) as typeof __statsVariants_default;
  const bandVariants = (motionResult?.bandVariants ?? __bandVariants_default) as typeof __bandVariants_default;

  const { simBins: __data, maxBinCount, xDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, bar, confidenceBand, p5Line, p50Line, p95Line, meanLine, statsBox, statLabel, annotation } = mergedStyles;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ binLabel: string; count: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({ domain: xDomain, range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: [0, maxBinCount * 1.1], range: [innerHeight, 0], nice: true });

  const p5X = xScale(simStats.p5);
  const p50X = xScale(simStats.p50);
  const p95X = xScale(simStats.p95);
  const meanX = xScale(simStats.mean);

  const statLines = [
    { x: p5X, label: `P5: $${simStats.p5.toFixed(1)}M`, style: p5Line, color: p5Line.stroke },
    { x: p50X, label: `P50: $${simStats.p50.toFixed(1)}M`, style: p50Line, color: p50Line.stroke },
    { x: p95X, label: `P95: $${simStats.p95.toFixed(1)}M`, style: p95Line, color: p95Line.stroke },
  ];

  const statsItems = [
    { label: 'Mean', value: `$${simStats.mean.toFixed(1)}M` },
    { label: 'Std Dev', value: `$${simStats.stdDev.toFixed(1)}M` },
    { label: 'P5', value: `$${simStats.p5.toFixed(1)}M` },
    { label: 'P50', value: `$${simStats.p50.toFixed(1)}M` },
    { label: 'P95', value: `$${simStats.p95.toFixed(1)}M` },
    { label: 'P(NPV>0)', value: `${(simStats.probPositive * 100).toFixed(1)}%` },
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
        numTicksX={8}
        tickFormatX={((v: unknown) => `$${Number(v)}M`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
          {/* 90% confidence interval band */}
          <AnimatedElement
            animate={animate}
            element="rect"
            x={p5X}
            y={0}
            width={Math.max(0, p95X - p5X)}
            height={innerHeight}
            fill={confidenceBand.fill}
            fillOpacity={confidenceBand.opacity}
            variants={bandVariants}
          />

          {/* Histogram bars */}
          {__data.map((bin, i) => {
            const x = xScale(bin.x0);
            const binW = xScale(bin.x1) - x;
            const barH = innerHeight - (yScale(bin.count) ?? 0);
            const y = innerHeight - barH;
            const isHovered = hoveredIndex === i;

            return (
              <AnimatedElement
                key={`bar-${uid}-${i}`}
                animate={animate}
                element="rect"
                x={x}
                y={y}
                width={binW}
                height={barH}
                fill={bar.fill}
                fillOpacity={isHovered ? 1 : bar.fillOpacity}
                stroke={bar.stroke}
                strokeOpacity={bar.strokeOpacity}
                strokeWidth={bar.strokeWidth}
                rx={bar.borderRadius}
                variants={barVariants}
                custom={i}
                style={{ transformOrigin: `${x + binW / 2}px ${innerHeight}px`, cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                  handleMouseMove(e, i, { binLabel: `$${bin.x0}M – $${bin.x1}M`, count: bin.count })
                }
                onMouseLeave={handleMouseLeave}
              />
            );
          })}

          {/* Stat lines (P5, P50, P95) */}
          {statLines.map((sl) => (
            <AnimatedElement
              key={`statline-${uid}-${sl.label}`}
              animate={animate}
              element="g"
              variants={lineVariants}
            >
              <line
                x1={sl.x}
                y1={0}
                x2={sl.x}
                y2={innerHeight}
                stroke={sl.style.stroke}
                strokeWidth={sl.style.strokeWidth}
                strokeDasharray={sl.style.strokeDasharray}
              />
              <text
                x={sl.x}
                y={-6}
                textAnchor="middle"
                fill={sl.color}
                fontSize={annotation.fontSize}
                fontFamily={annotation.fontFamily}
                fontWeight={annotation.fontWeight}
              >
                {sl.label}
              </text>
            </AnimatedElement>
          ))}

          {/* Mean marker line */}
          <line
            x1={meanX}
            y1={0}
            x2={meanX}
            y2={innerHeight}
            stroke={meanLine.stroke}
            strokeWidth={meanLine.strokeWidth}
            strokeDasharray={meanLine.strokeDasharray}
          />

          {/* Annotations */}
          {annotations && annotations.length > 0 && (() => {
            const resolver: CoordinateResolver = {
              coordSystem: 'cartesian',
              innerWidth,
              innerHeight,
              resolveX: (v) => {
                if (typeof v === 'number') return xScale(v) ?? null;
                return null;
              },
              resolveY: (v) => yScale(v as number) ?? null,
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

          {/* Stats box (positioned relative to Group origin) */}
          <g transform={`translate(${innerWidth + 12}, ${4})`}>
            <AnimatedElement
              animate={animate}
              element="g"
              variants={statsVariants}
            >
              {statsItems.map((item, i) => (
                <g key={`stat-${uid}-${i}`}>
                  <text
                    x={0}
                    y={i * statsBox.lineHeight}
                    fill={statLabel.fill}
                    fontSize={statLabel.fontSize}
                    fontFamily={statLabel.fontFamily}
                  >
                    {item.label}
                  </text>
                  <text
                    x={0}
                    y={i * statsBox.lineHeight + 11}
                    fill={statsBox.fill}
                    fontSize={statsBox.fontSize}
                    fontFamily={statsBox.fontFamily}
                    fontWeight={600}
                  >
                    {item.value}
                  </text>
                </g>
              ))}
            </AnimatedElement>
          </g>
      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.binLabel}</div>
            <div>Frequency: {data.count}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
