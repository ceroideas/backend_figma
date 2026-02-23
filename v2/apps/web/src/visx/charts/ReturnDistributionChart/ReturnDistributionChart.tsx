import React, { useId } from 'react';
import { Bar, LinePath } from '@visx/shape';
import { curveNatural } from '@visx/curve';
import { scaleLinear } from '@visx/scale';
import { motion } from 'framer-motion';
import { normalCurve, stats, xDomain, getBinX0, getBinX1, getBinCount, resolveData } from './ReturnDistributionChart.data';
import type { HistBin } from './ReturnDistributionChart.data';
import { createReturnDistributionStyles } from './ReturnDistributionChart.styles';
import { createReturnDistributionChartMotion, barVariants as __barVariants_default, curveClipVariants as __curveClipVariants_default, curveClipTransition as __curveClipTransition_default, varLineVariants as __varLineVariants_default, statsVariants as __statsVariants_default } from './ReturnDistributionChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import { useTheme } from '@core/theme';
import { deepMerge } from '@core/utils';
import { isDataPointArray } from '@core/data';
import { CartesianFrame } from '@core/components';
import { useChartInView } from '@core/motion';

export function ReturnDistributionChart({
  width,
  height,
  animate = true,
  styleOverrides, motionOverrides,
  externalData }: ChartProps) {
  const { tokens, chartTheme } = useTheme();
  const inView = useChartInView();
  const baseStyles = React.useMemo(
    () => createReturnDistributionStyles(tokens, chartTheme),
    [tokens, chartTheme],
  );
  const styles = styleOverrides ? deepMerge(baseStyles, styleOverrides) : baseStyles;
  const uid = useId();
  const __motionResult = React.useMemo(
    () => motionOverrides ? createReturnDistributionChartMotion(motionOverrides as Record<string, unknown>) : null,
    [motionOverrides],
  );
  const { bins: __data, totalCount, maxCount, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const barVariants = __motionResult?.barVariants ?? __barVariants_default;
  const curveClipVariants = __motionResult?.curveClipVariants ?? __curveClipVariants_default;
  const curveClipTransition = __motionResult?.curveClipTransition ?? __curveClipTransition_default;
  const varLineVariants = __motionResult?.varLineVariants ?? __varLineVariants_default;
  const statsVariants = __motionResult?.statsVariants ?? __statsVariants_default;
  const { margin, axis, grid, bar: barStyle, normalCurve: curveStyle, varLine, cvarLine, zeroLine, statsBox } = styles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({ domain: xDomain, range: [0, innerWidth] });
  const yScale = scaleLinear({ domain: yDomain, range: [innerHeight, 0], nice: true });

  const varX = xScale(stats.var95) ?? 0;
  const cvarX = xScale(stats.cvar95) ?? 0;
  const zeroX = xScale(0) ?? 0;

  const curveClipId = `ret-dist-clip-${uid}`;

  const formatPct = (v: number | { valueOf(): number }) => {
    const n = typeof v === 'number' ? v : Number(v.valueOf());
    return `${n > 0 ? '+' : ''}${n.toFixed(0)}%`;
  };

  const statsItems = [
    { label: 'Mean', value: `${stats.mean.toFixed(2)}%` },
    { label: 'Std Dev', value: `${stats.stdDev.toFixed(2)}%` },
    { label: 'Skewness', value: stats.skewness.toFixed(2) },
    { label: 'Kurtosis', value: stats.kurtosis.toFixed(2) },
    { label: 'VaR 95%', value: `${stats.var95.toFixed(2)}%` },
    { label: 'CVaR 95%', value: `${stats.cvar95.toFixed(2)}%` },
  ];

  return (
    <CartesianFrame
      width={width}
      height={height}
      margin={margin}
      xScale={xScale}
      yScale={yScale}
      axis={axis}
      grid={grid}
      numTicksX={8}
      tickFormatX={formatPct as (v: unknown) => string}
    >
      <defs>
        <clipPath id={curveClipId}>
          {animate ? (
            <motion.rect
              x={0}
              y={0}
              height={innerHeight + margin.top + margin.bottom}
              variants={curveClipVariants}
              initial="hidden"
              animate={inView ? 'visible' : 'hidden'}
              transition={curveClipTransition}
            />
          ) : (
            <rect x={0} y={0} width={innerWidth} height={innerHeight + margin.top + margin.bottom} />
          )}
        </clipPath>
      </defs>

        {/* Zero reference line */}
        <line
          x1={zeroX}
          y1={0}
          x2={zeroX}
          y2={innerHeight}
          stroke={zeroLine.stroke}
          strokeWidth={zeroLine.strokeWidth}
          strokeDasharray={zeroLine.strokeDasharray}
        />

        {/* Histogram bars */}
        {__data.map((bin, i) => {
          const x = xScale(getBinX0(bin));
          const binW = xScale(getBinX1(bin)) - xScale(getBinX0(bin));
          const barH = innerHeight - (yScale(getBinCount(bin)) ?? 0);
          const y = innerHeight - barH;

          return animate ? (
            <motion.rect
              key={`bar-${uid}-${i}`}
              x={x}
              y={y}
              width={binW}
              height={barH}
              fill={barStyle.fill}
              fillOpacity={barStyle.fillOpacity}
              stroke={barStyle.stroke}
              strokeOpacity={barStyle.strokeOpacity}
              strokeWidth={barStyle.strokeWidth}
              variants={barVariants}
              initial="hidden"
              animate={inView ? 'visible' : 'hidden'}
              custom={i}
              style={{ transformOrigin: `${x + binW / 2}px ${innerHeight}px` }}
            />
          ) : (
            <Bar
              key={`bar-${uid}-${i}`}
              x={x}
              y={y}
              width={binW}
              height={barH}
              fill={barStyle.fill}
              fillOpacity={barStyle.fillOpacity}
              stroke={barStyle.stroke}
              strokeOpacity={barStyle.strokeOpacity}
              strokeWidth={barStyle.strokeWidth}
            />
          );
        })}

        {/* Normal distribution overlay */}
        <g clipPath={`url(#${curveClipId})`}>
          <LinePath
            data={normalCurve}
            x={(d) => xScale(d.x) ?? 0}
            y={(d) => yScale(d.y) ?? 0}
            curve={curveNatural}
            stroke={curveStyle.stroke}
            strokeWidth={curveStyle.strokeWidth}
            fill={curveStyle.fill}
          />
        </g>

        {/* VaR line */}
        {animate ? (
          <motion.g
            variants={varLineVariants}
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
          >
            <line
              x1={varX}
              y1={0}
              x2={varX}
              y2={innerHeight}
              stroke={varLine.stroke}
              strokeWidth={varLine.strokeWidth}
              strokeDasharray={varLine.strokeDasharray}
            />
            <text
              x={varX + 4}
              y={12}
              fill={varLine.stroke}
              fontSize={9}
              fontFamily={statsBox.fontFamily}
              fontWeight={600}
            >
              VaR 95%
            </text>
          </motion.g>
        ) : (
          <>
            <line
              x1={varX}
              y1={0}
              x2={varX}
              y2={innerHeight}
              stroke={varLine.stroke}
              strokeWidth={varLine.strokeWidth}
              strokeDasharray={varLine.strokeDasharray}
            />
            <text
              x={varX + 4}
              y={12}
              fill={varLine.stroke}
              fontSize={9}
              fontFamily={statsBox.fontFamily}
              fontWeight={600}
            >
              VaR 95%
            </text>
          </>
        )}

        {/* CVaR line */}
        {animate ? (
          <motion.g
            variants={varLineVariants}
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
          >
            <line
              x1={cvarX}
              y1={0}
              x2={cvarX}
              y2={innerHeight}
              stroke={cvarLine.stroke}
              strokeWidth={cvarLine.strokeWidth}
              strokeDasharray={cvarLine.strokeDasharray}
            />
            <text
              x={cvarX - 4}
              y={26}
              fill={cvarLine.stroke}
              fontSize={9}
              fontFamily={statsBox.fontFamily}
              fontWeight={600}
              textAnchor="end"
            >
              CVaR 95%
            </text>
          </motion.g>
        ) : (
          <>
            <line
              x1={cvarX}
              y1={0}
              x2={cvarX}
              y2={innerHeight}
              stroke={cvarLine.stroke}
              strokeWidth={cvarLine.strokeWidth}
              strokeDasharray={cvarLine.strokeDasharray}
            />
            <text
              x={cvarX - 4}
              y={26}
              fill={cvarLine.stroke}
              fontSize={9}
              fontFamily={statsBox.fontFamily}
              fontWeight={600}
              textAnchor="end"
            >
              CVaR 95%
            </text>
          </>
        )}

      {/* Stats annotation box — positioned relative to inner coordinate space */}
      {animate ? (
        <motion.g
          variants={statsVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
        >
          <g transform={`translate(${innerWidth + 16}, ${8})`}>
            <rect
              x={0}
              y={0}
              width={118}
              height={statsItems.length * 18 + 12}
              rx={4}
              fill={statsBox.bg}
              stroke={statsBox.border}
              strokeWidth={1}
            />
            {statsItems.map((item, i) => (
              <React.Fragment key={`stat-${uid}-${i}`}>
                <text
                  x={8}
                  y={18 + i * 18}
                  fill={statsBox.labelColor}
                  fontSize={statsBox.fontSize}
                  fontFamily={statsBox.fontFamily}
                >
                  {item.label}
                </text>
                <text
                  x={110}
                  y={18 + i * 18}
                  fill={statsBox.textColor}
                  fontSize={statsBox.fontSize}
                  fontFamily={statsBox.fontFamily}
                  fontWeight={600}
                  textAnchor="end"
                >
                  {item.value}
                </text>
              </React.Fragment>
            ))}
          </g>
        </motion.g>
      ) : (
        <g transform={`translate(${innerWidth + 16}, ${8})`}>
          <rect
            x={0}
            y={0}
            width={118}
            height={statsItems.length * 18 + 12}
            rx={4}
            fill={statsBox.bg}
            stroke={statsBox.border}
            strokeWidth={1}
          />
          {statsItems.map((item, i) => (
            <React.Fragment key={`stat-${uid}-${i}`}>
              <text
                x={8}
                y={18 + i * 18}
                fill={statsBox.labelColor}
                fontSize={statsBox.fontSize}
                fontFamily={statsBox.fontFamily}
              >
                {item.label}
              </text>
              <text
                x={110}
                y={18 + i * 18}
                fill={statsBox.textColor}
                fontSize={statsBox.fontSize}
                fontFamily={statsBox.fontFamily}
                fontWeight={600}
                textAnchor="end"
              >
                {item.value}
              </text>
            </React.Fragment>
          ))}
        </g>
      )}
    </CartesianFrame>
  );
}
