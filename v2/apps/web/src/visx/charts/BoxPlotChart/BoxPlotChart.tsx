import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip, AnimatedElement, CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import {
  getRole,
  getMin,
  getQ1,
  getMedian,
  getQ3,
  getMax,
  getOutliers,
  resolveData,
  type BoxPlotDatum,
} from './BoxPlotChart.data';
import { createBoxPlotStyles } from './BoxPlotChart.styles';
import {
  createBoxPlotChartMotion,
  boxVariants as __boxVariants_default,
  whiskerVariants as __whiskerVariants_default,
  outlierVariants as __outlierVariants_default,
} from './BoxPlotChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function BoxPlotChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createBoxPlotStyles,
    createMotion: createBoxPlotChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const boxVariants = (motionResult?.boxVariants ?? __boxVariants_default) as typeof __boxVariants_default;
  const whiskerVariants = (motionResult?.whiskerVariants ?? __whiskerVariants_default) as typeof __whiskerVariants_default;
  const outlierVariants = (motionResult?.outlierVariants ?? __outlierVariants_default) as typeof __outlierVariants_default;

  const { boxPlotData: __data } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, box, whisker, median, outlier } = mergedStyles;
  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<BoxPlotDatum>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;
  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleBand({
    domain: __data.map(getRole),
    range: [0, innerWidth],
    padding: 0.3,
  });

  const allValues = __data.flatMap(d => [
    getMin(d),
    getMax(d),
    ...getOutliers(d),
  ]);
  const yMin = Math.min(...allValues);
  const yMax = Math.max(...allValues);

  const yScale = scaleLinear({
    domain: [Math.floor(yMin / 10) * 10, Math.ceil(yMax / 10) * 10],
    range: [innerHeight, 0],
    nice: true,
  });

  const boxWidth = xScale.bandwidth();

  return (
    <div style={{ position: 'relative' }} onTouchStart={markTouch}>
      <CartesianFrame
        width={width} height={height} margin={margin}
        xScale={xScale} yScale={yScale}
        axis={axis} grid={grid}
        useSmartAxis
        onLabelTooltip={onLabelTooltip}
      >
          {/* Box plots */}
          {__data.map((datum, i) => {
            const role = getRole(datum);
            const minVal = getMin(datum);
            const q1Val = getQ1(datum);
            const medianVal = getMedian(datum);
            const q3Val = getQ3(datum);
            const maxVal = getMax(datum);
            const outliers = getOutliers(datum);

            const x = xScale(role) || 0;
            const centerX = x + boxWidth / 2;

            const yMinPos = yScale(minVal);
            const yQ1 = yScale(q1Val);
            const yMedian = yScale(medianVal);
            const yQ3 = yScale(q3Val);
            const yMaxPos = yScale(maxVal);

            const boxHeight = yQ1 - yQ3;
            const whiskerWidth = boxWidth * 0.4;

            return (
              <Group key={`box-${uid}-${role}`}>
                {/* Upper whisker (max to Q3) */}
                <AnimatedElement
                  animate={animate}
                  element="line"
                  x1={centerX}
                  y1={yMaxPos}
                  x2={centerX}
                  y2={yQ3}
                  stroke={whisker.stroke}
                  strokeWidth={whisker.strokeWidth}
                  variants={whiskerVariants}
                  custom={i}
                />
                {/* Max cap */}
                <AnimatedElement
                  animate={animate}
                  element="line"
                  x1={centerX - whiskerWidth / 2}
                  y1={yMaxPos}
                  x2={centerX + whiskerWidth / 2}
                  y2={yMaxPos}
                  stroke={whisker.stroke}
                  strokeWidth={whisker.strokeWidth}
                  variants={whiskerVariants}
                  custom={i}
                />

                {/* Lower whisker (Q1 to min) */}
                <AnimatedElement
                  animate={animate}
                  element="line"
                  x1={centerX}
                  y1={yQ1}
                  x2={centerX}
                  y2={yMinPos}
                  stroke={whisker.stroke}
                  strokeWidth={whisker.strokeWidth}
                  variants={whiskerVariants}
                  custom={i}
                />
                {/* Min cap */}
                <AnimatedElement
                  animate={animate}
                  element="line"
                  x1={centerX - whiskerWidth / 2}
                  y1={yMinPos}
                  x2={centerX + whiskerWidth / 2}
                  y2={yMinPos}
                  stroke={whisker.stroke}
                  strokeWidth={whisker.strokeWidth}
                  variants={whiskerVariants}
                  custom={i}
                />

                {/* Box (Q1 to Q3) */}
                <AnimatedElement
                  animate={animate}
                  element="rect"
                  x={x}
                  y={yQ3}
                  width={boxWidth}
                  height={boxHeight}
                  fill={box.fill}
                  fillOpacity={box.fillOpacity}
                  stroke={box.stroke}
                  strokeWidth={box.strokeWidth}
                  variants={boxVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, i, datum)
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />

                {/* Median line */}
                <AnimatedElement
                  animate={animate}
                  element="line"
                  x1={x}
                  y1={yMedian}
                  x2={x + boxWidth}
                  y2={yMedian}
                  stroke={median.stroke}
                  strokeWidth={median.strokeWidth}
                  variants={boxVariants}
                  custom={i}
                />

                {/* Outliers */}
                {outliers.map((outlierVal, outlierIdx) => {
                  const yOutlier = yScale(outlierVal);
                  return (
                    <AnimatedElement
                      key={`${role}-outlier-${outlierIdx}`}
                      animate={animate}
                      element="circle"
                      cx={centerX}
                      cy={yOutlier}
                      r={outlier.radius}
                      fill={outlier.fill}
                      variants={outlierVariants}
                      custom={i}
                    />
                  );
                })}
              </Group>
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
                  return bandX != null ? bandX + xScale.bandwidth() / 2 : null;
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
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{getRole(data)}</div>
            <div>Max: ${getMax(data)}K</div>
            <div>Q3: ${getQ3(data)}K</div>
            <div>Median: ${getMedian(data)}K</div>
            <div>Q1: ${getQ1(data)}K</div>
            <div>Min: ${getMin(data)}K</div>
            {getOutliers(data).length > 0 && (
              <div style={{ marginTop: 4, paddingTop: 4, borderTop: `1px solid ${tokens.colors.border}` }}>
                Outliers: ${getOutliers(data).join('K, $')}K
              </div>
            )}
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
