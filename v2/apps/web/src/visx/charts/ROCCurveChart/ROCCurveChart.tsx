import React, { useId } from 'react';
import { LinePath, AreaClosed } from '@visx/shape';
import { scaleLinear } from '@visx/scale';
import { motion } from 'framer-motion';
import { diagonalData, getFPR, getTPR, resolveData } from './ROCCurveChart.data';
import type { ROCDatum } from './ROCCurveChart.data';
import { createRocStyles } from './ROCCurveChart.styles';
import { createROCCurveChartMotion, clipTransition as __clipTransition_default, aucTextVariants as __aucTextVariants_default, diagonalVariants as __diagonalVariants_default } from './ROCCurveChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import { deepMerge } from '@core/utils';
import { useTheme } from '@core/theme';
import { isDataPointArray } from '@core/data';
import { CartesianFrame } from '@core/components';
import { useChartInView } from '@core/motion';

export function ROCCurveChart({ width, height, animate = true, styleOverrides, motionOverrides , externalData }: ChartProps) {
  const { tokens, chartTheme } = useTheme();
  const inView = useChartInView();
  const styles = React.useMemo(() => createRocStyles(tokens, chartTheme), [tokens, chartTheme]);
  const uid = useId();
  const __motionResult = React.useMemo(
    () => motionOverrides ? createROCCurveChartMotion(motionOverrides as Record<string, unknown>) : null,
    [motionOverrides],
  );
  const { rocData: __data, auc, aucFormatted } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const clipTransition = __motionResult?.clipTransition ?? __clipTransition_default;
  const aucTextVariants = __motionResult?.aucTextVariants ?? __aucTextVariants_default;
  const diagonalVariants = __motionResult?.diagonalVariants ?? __diagonalVariants_default;
  const clipId = `roc-clip-${uid}`;
  const mergedStyles = styleOverrides
    ? deepMerge(styles, styleOverrides)
    : styles;
  const { margin, axis, grid } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({
    domain: [0, 1],
    range: [0, innerWidth],
  });

  const yScale = scaleLinear({
    domain: [0, 1],
    range: [innerHeight, 0],
  });

  return (
    <CartesianFrame
      width={width}
      height={height}
      margin={margin}
      xScale={xScale}
      yScale={yScale}
      axis={axis}
      grid={grid}
      tickFormatX={((v: unknown) => `${v}`) as (v: unknown) => string}
      tickFormatY={((v: unknown) => `${v}`) as (v: unknown) => string}
    >
        <defs>
          <clipPath id={clipId}>
            {animate ? (
              <motion.rect
                x={0}
                y={0}
                height={innerHeight + margin.top}
                initial={{ width: 0 }}
                animate={inView ? { width: innerWidth + margin.right } : { width: 0 }}
                transition={clipTransition}
              />
            ) : (
              <rect x={0} y={0} width={innerWidth + margin.right} height={innerHeight + margin.top} />
            )}
          </clipPath>
        </defs>

        {/* Diagonal reference line (random classifier) */}
        {animate ? (
          <motion.line
            x1={xScale(0)}
            y1={yScale(0)}
            x2={xScale(1)}
            y2={yScale(1)}
            stroke={mergedStyles.diagonalColor}
            strokeWidth={mergedStyles.diagonalWidth}
            strokeDasharray={mergedStyles.diagonalDash}
            variants={diagonalVariants}
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
          />
        ) : (
          <line
            x1={xScale(0)}
            y1={yScale(0)}
            x2={xScale(1)}
            y2={yScale(1)}
            stroke={mergedStyles.diagonalColor}
            strokeWidth={mergedStyles.diagonalWidth}
            strokeDasharray={mergedStyles.diagonalDash}
          />
        )}

        {/* ROC area + curve (clip-path reveal) */}
        <g clipPath={`url(#${clipId})`}>
          <AreaClosed
            data={__data}
            x={(d) => xScale(getFPR(d)) ?? 0}
            y={(d) => yScale(getTPR(d)) ?? 0}
            yScale={yScale}
            fill={mergedStyles.areaFill}
            opacity={mergedStyles.areaOpacity}
          />
          <LinePath
            data={__data}
            x={(d) => xScale(getFPR(d)) ?? 0}
            y={(d) => yScale(getTPR(d)) ?? 0}
            stroke={mergedStyles.curveColor}
            strokeWidth={mergedStyles.curveWidth}
          />
        </g>

        {/* AUC label */}
        {animate ? (
          <motion.g
            variants={aucTextVariants}
            initial="hidden"
            animate={inView ? 'visible' : 'hidden'}
          >
            <text
              x={innerWidth * 0.65}
              y={innerHeight * 0.55}
              fontSize={mergedStyles.aucLabelFontSize}
              fontFamily={mergedStyles.aucLabelFontFamily}
              fill={mergedStyles.aucLabelColor}
              textAnchor="middle"
            >AUC</text>
            <text
              x={innerWidth * 0.65}
              y={innerHeight * 0.55 + 28}
              fontSize={mergedStyles.aucValueFontSize}
              fontFamily={mergedStyles.aucLabelFontFamily}
              fill={mergedStyles.aucLabelColor}
              fontWeight={mergedStyles.aucValueFontWeight}
              textAnchor="middle"
            >{aucFormatted}</text>
          </motion.g>
        ) : (
          <g>
            <text
              x={innerWidth * 0.65}
              y={innerHeight * 0.55}
              fontSize={mergedStyles.aucLabelFontSize}
              fontFamily={mergedStyles.aucLabelFontFamily}
              fill={mergedStyles.aucLabelColor}
              textAnchor="middle"
            >AUC</text>
            <text
              x={innerWidth * 0.65}
              y={innerHeight * 0.55 + 28}
              fontSize={mergedStyles.aucValueFontSize}
              fontFamily={mergedStyles.aucLabelFontFamily}
              fill={mergedStyles.aucLabelColor}
              fontWeight={mergedStyles.aucValueFontWeight}
              textAnchor="middle"
            >{aucFormatted}</text>
          </g>
        )}

    </CartesianFrame>
  );
}
