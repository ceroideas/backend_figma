import React, { useId } from 'react';
import { LinePath, AreaClosed } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scaleTime, scaleLinear } from '@visx/scale';
import { motion } from 'framer-motion';
import { yDomain, getDate, get1yr, get3yr, get5yr, resolveData } from './RollingReturnsChart.data';
import type { RollingReturnDatum } from './RollingReturnsChart.data';
import { createRollingReturnsStyles } from './RollingReturnsChart.styles';
import { createRollingReturnsChartMotion, clipVariants as __clipVariants_default, clipTransition as __clipTransition_default, bandVariants as __bandVariants_default } from './RollingReturnsChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import { useTheme } from '@core/theme';
import { deepMerge } from '@core/utils';
import { isDataPointArray } from '@core/data';
import { useChartInView } from '@core/motion';
import { CartesianFrame } from '@core/components';

export function RollingReturnsChart({
  width,
  height,
  animate = true,
  styleOverrides, motionOverrides,
  externalData }: ChartProps) {
  const { tokens, chartTheme } = useTheme();
  const inView = useChartInView();
  const baseStyles = React.useMemo(
    () => createRollingReturnsStyles(tokens, chartTheme),
    [tokens, chartTheme],
  );
  const styles = styleOverrides ? deepMerge(baseStyles, styleOverrides) : baseStyles;
  const uid = useId();
  const __motionResult = React.useMemo(
    () => motionOverrides ? createRollingReturnsChartMotion(motionOverrides as Record<string, unknown>) : null,
    [motionOverrides],
  );
  const { rollingData: __data, xDomain, bandData } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const clipVariants = __motionResult?.clipVariants ?? __clipVariants_default;
  const clipTransition = __motionResult?.clipTransition ?? __clipTransition_default;
  const bandVariants = __motionResult?.bandVariants ?? __bandVariants_default;
  const { margin, axis, grid, line1yr, line3yr, line5yr, band, zeroLine, legend } = styles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleTime({ domain: xDomain, range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: yDomain, range: [innerHeight, 0], nice: true });

  const xAcc = (d: { date: Date }) => xScale(d.date) ?? 0;
  const zeroY = yScale(0) ?? 0;

  const lines = [
    { data: __data, y: (d: (typeof __data)[0]) => yScale(get1yr(d)) ?? 0, style: line1yr, label: '1-Year', delay: 0 },
    { data: __data, y: (d: (typeof __data)[0]) => yScale(get3yr(d)) ?? 0, style: line3yr, label: '3-Year', delay: 0.4 },
    { data: __data, y: (d: (typeof __data)[0]) => yScale(get5yr(d)) ?? 0, style: line5yr, label: '5-Year', delay: 0.8 },
  ];

  const formatDate = (v: Date | { valueOf(): number }) => {
    const d = v instanceof Date ? v : new Date(v.valueOf());
    const months = ['Jan', 'Apr', 'Jul', 'Oct'];
    const m = d.getMonth();
    if (m % 3 === 0) return `${months[m / 3]}'${String(d.getFullYear()).slice(2)}`;
    return '';
  };

  const formatPct = (v: number | { valueOf(): number }) => {
    const n = typeof v === 'number' ? v : Number(v.valueOf());
    return `${n > 0 ? '+' : ''}${n.toFixed(0)}%`;
  };

  return (
    <CartesianFrame
      width={width}
      height={height}
      margin={margin}
      xScale={xScale}
      yScale={yScale}
      axis={axis}
      grid={grid}
      numTicksX={Math.max(4, Math.floor(innerWidth / 80))}
      numTicksY={6}
      tickFormatX={formatDate as (v: unknown) => string}
      tickFormatY={formatPct as (v: unknown) => string}
    >
        {/* Zero reference line */}
        <line
          x1={0}
          y1={zeroY}
          x2={innerWidth}
          y2={zeroY}
          stroke={zeroLine.stroke}
          strokeWidth={zeroLine.strokeWidth}
          strokeDasharray={zeroLine.strokeDasharray}
        />

        {/* Shaded band between min and max across all windows */}
        {animate ? (
          <motion.g
            variants={bandVariants}
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
          >
            <AreaClosed
              data={bandData}
              x={(d) => xScale(d.date) ?? 0}
              y0={(d) => yScale(d.min) ?? 0}
              y1={(d) => yScale(d.max) ?? 0}
              yScale={yScale}
              curve={curveMonotoneX}
              fill={band.fill}
              fillOpacity={band.fillOpacity}
            />
          </motion.g>
        ) : (
          <AreaClosed
            data={bandData}
            x={(d) => xScale(d.date) ?? 0}
            y0={(d) => yScale(d.min) ?? 0}
            y1={(d) => yScale(d.max) ?? 0}
            yScale={yScale}
            curve={curveMonotoneX}
            fill={band.fill}
            fillOpacity={band.fillOpacity}
          />
        )}

        {/* Lines with sequential clip animation */}
        {lines.map((line, i) => {
          const clipId = `rolling-clip-${uid}-${i}`;
          return (
            <React.Fragment key={clipId}>
              <defs>
                <clipPath id={clipId}>
                  {animate ? (
                    <motion.rect
                      x={0}
                      y={0}
                      height={innerHeight}
                      variants={clipVariants}
                      initial="hidden"
                      animate={inView ? 'visible' : 'hidden'}
                      transition={clipTransition(line.delay)}
                    />
                  ) : (
                    <rect x={0} y={0} width={innerWidth} height={innerHeight} />
                  )}
                </clipPath>
              </defs>
              <g clipPath={`url(#${clipId})`}>
                <LinePath
                  data={line.data}
                  x={(d) => xAcc(d)}
                  y={line.y}
                  curve={curveMonotoneX}
                  stroke={line.style.stroke}
                  strokeWidth={line.style.strokeWidth}
                />
              </g>
            </React.Fragment>
          );
        })}

        {/* Legend (positioned relative to Group origin) */}
        <g transform={`translate(${innerWidth - 120 + margin.right}, 0)`}>
          {lines.map((line, i) => (
            <g key={line.label} transform={`translate(0, ${i * 16})`}>
              <line
                x1={0}
                y1={0}
                x2={14}
                y2={0}
                stroke={line.style.stroke}
                strokeWidth={line.style.strokeWidth}
              />
              <text
                x={20}
                y={4}
                fontSize={legend.fontSize}
                fill={legend.fill}
                fontFamily={legend.fontFamily}
              >
                {line.label}
              </text>
            </g>
          ))}
        </g>
    </CartesianFrame>
  );
}
