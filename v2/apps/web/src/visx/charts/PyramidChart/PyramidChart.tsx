import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { InteractiveLegend } from '@core/components';
import { getAgeGroup, getMale, getFemale, resolveData } from './PyramidChart.data';
import { createPyramidStyles } from './PyramidChart.styles';
import { createPyramidChartMotion, pyramidVariants as __pyramidVariants_default } from './PyramidChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

function formatPopulation(value: number): string {
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return `${value}`;
}

const SERIES_KEYS = ['Male', 'Female'] as const;

export function PyramidChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createPyramidStyles,
    createMotion: createPyramidChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const pyramidVariants = (motionResult?.pyramidVariants ?? __pyramidVariants_default) as typeof __pyramidVariants_default;
  const { pyramidData: __data, yDomain, xDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, bar, divider } = mergedStyles;
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ ageGroup: string; male: number; female: number }, string>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();
  const { hiddenSeries, isVisible, toggleSeries } = useSeriesToggle(SERIES_KEYS as unknown as string[]);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'bottom' });

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const centerX = innerWidth / 2;

  const yScale = scaleBand({
    domain: yDomain,
    range: [0, innerHeight],
    padding: 0.1,
  });

  const xScale = scaleLinear({
    domain: xDomain,
    range: [0, centerX - 20],
    nice: true,
  });

  const barHeight = yScale.bandwidth();

  const showMale = isVisible('Male');
  const showFemale = isVisible('Female');

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <div style={{ flex: 1, minWidth: 0, position: 'relative' }} onTouchStart={markTouch}>
        <CartesianFrame
          width={chartWidth}
          height={chartHeight}
          margin={margin}
          xScale={xScale}
          yScale={yScale}
          axis={axis}
          grid={grid}
          useSmartAxis
          showGridColumns
          onLabelTooltip={onLabelTooltip}
          tickFormatX={((v: unknown) => formatPopulation(v as number)) as (v: unknown) => string}
        >
            {/* Center divider line */}
            <line
              x1={centerX}
              y1={0}
              x2={centerX}
              y2={innerHeight}
              stroke={divider.stroke}
              strokeWidth={divider.width}
            />

            {/* Male bars (left side) */}
            {showMale && __data.map((d, i) => {
              const y = yScale(getAgeGroup(d)) ?? 0;
              const bw = xScale(getMale(d));
              const x = centerX - bw;
              const isHovered = hoveredKey === `male-${i}`;

              return (
                <AnimatedElement
                  key={`male-${uid}-${i}`}
                  animate={animate}
                  element="rect"
                  x={x}
                  y={y}
                  width={bw}
                  height={barHeight}
                  rx={bar.borderRadius}
                  fill={bar.male}
                  opacity={isHovered ? 1 : 0.9}
                  variants={pyramidVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, `male-${i}`, { ageGroup: getAgeGroup(d), male: getMale(d), female: getFemale(d) })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
              );
            })}

            {/* Female bars (right side) */}
            {showFemale && __data.map((d, i) => {
              const y = yScale(getAgeGroup(d)) ?? 0;
              const bw = xScale(getFemale(d));
              const isHovered = hoveredKey === `female-${i}`;

              return (
                <AnimatedElement
                  key={`female-${uid}-${i}`}
                  animate={animate}
                  element="rect"
                  x={centerX}
                  y={y}
                  width={bw}
                  height={barHeight}
                  rx={bar.borderRadius}
                  fill={bar.female}
                  opacity={isHovered ? 1 : 0.9}
                  variants={pyramidVariants}
                  custom={i}
                  onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                    handleMouseMove(e, `female-${i}`, { ageGroup: getAgeGroup(d), male: getMale(d), female: getFemale(d) })
                  }
                  onMouseLeave={handleMouseLeave}
                  style={{ cursor: 'pointer' }}
                />
              );
            })}

            {/* Age group labels in the center */}
            {__data.map((d, i) => {
              const y = yScale(getAgeGroup(d)) ?? 0;
              return (
                <text
                  key={`label-${uid}-${i}`}
                  x={centerX}
                  y={y + barHeight / 2}
                  textAnchor="middle"
                  fill={tokens.colors.textPrimary}
                  fontSize={11}
                  fontFamily="'Inter', sans-serif"
                  fontWeight={600}
                  dominantBaseline="middle"
                  pointerEvents="none"
                >
                  {getAgeGroup(d)}
                </text>
              );
            })}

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
                resolveY: (v) => {
                  if (typeof v === 'string') {
                    const bandY = yScale(v);
                    return bandY != null ? bandY + barHeight / 2 : null;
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

            {/* Male label */}
            <text
              x={centerX / 2}
              y={-8}
              textAnchor="middle"
              fill={tokens.colors.textPrimary}
              fontSize={12}
              fontFamily="'Inter', sans-serif"
              fontWeight={600}
            >
              Male
            </text>

            {/* Female label */}
            <text
              x={centerX + centerX / 2}
              y={-8}
              textAnchor="middle"
              fill={tokens.colors.textPrimary}
              fontSize={12}
              fontFamily="'Inter', sans-serif"
              fontWeight={600}
            >
              Female
            </text>
        </CartesianFrame>
        <AxisLabelTooltip tooltip={axisTooltip} />
        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.ageGroup}</div>
              <div>Male: {formatPopulation(data.male)}</div>
              <div>Female: {formatPopulation(data.female)}</div>
            </>
          )}
        </ChartTooltip>
      </div>
      <InteractiveLegend
        items={[
          { key: 'Male', label: 'Male', color: bar.male },
          { key: 'Female', label: 'Female', color: bar.female },
        ]}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="square"
        position="bottom"
      />
    </div>
  );
}
