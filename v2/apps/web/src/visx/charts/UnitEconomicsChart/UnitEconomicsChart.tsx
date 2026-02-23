import React from 'react';
import { scaleLinear, scaleBand } from '@visx/scale';
import { Group } from '@visx/group';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { resolveData } from './UnitEconomicsChart.data';
import type { LTVSegment } from './UnitEconomicsChart.data';
import { createUnitEconomicsStyles } from './UnitEconomicsChart.styles';
import { createUnitEconomicsChartMotion, barVariants as __barVariants_default, fadeVariants as __fadeVariants_default } from './UnitEconomicsChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function UnitEconomicsChart({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createUnitEconomicsStyles,
    createMotion: createUnitEconomicsChartMotion,
    styleOverrides,
    motionOverrides,
  });
  const barVariants = (motionResult?.barVariants ?? __barVariants_default) as typeof __barVariants_default;
  const fadeVariants = (motionResult?.fadeVariants ?? __fadeVariants_default) as typeof __fadeVariants_default;
  const { unitData: __data, ltvCacRatio, metrics } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ label: string; value: string }>();

  const { margin, ltvColor, cacColor, segmentColors, barWidth, barRadius, barOpacity, label, annotation, metricLabel, paybackColor } = mergedStyles;

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  // Layout: bars in the left ~60%, metrics + ratio annotation on the right
  const barsAreaWidth = innerWidth * 0.55;
  const metricsAreaX = barsAreaWidth + 20;

  const yScale = scaleLinear({
    domain: [0, __data.ltv * 1.1],
    range: [innerHeight, 0],
    nice: true,
  });

  const xScale = scaleBand<string>({
    domain: ['LTV', 'CAC'],
    range: [0, barsAreaWidth],
    padding: 0.4,
  });

  const computedBarWidth = Math.min(barWidth, xScale.bandwidth());

  // LTV bar segments
  const ltvX = (xScale('LTV') ?? 0) + (xScale.bandwidth() - computedBarWidth) / 2;
  const cacX = (xScale('CAC') ?? 0) + (xScale.bandwidth() - computedBarWidth) / 2;

  const cacBarHeight = innerHeight - yScale(__data.cac);

  // LTV segment offsets (stacked from bottom)
  const segments = __data.ltvSegments.map((seg, i) => {
    const segStart = __data.ltvSegments.slice(0, i).reduce((sum, s) => sum + s.value, 0);
    const segEnd = segStart + seg.value;
    return {
      ...seg,
      y: yScale(segEnd),
      height: yScale(segStart) - yScale(segEnd),
      color: segmentColors[i % segmentColors.length],
    };
  });

  // Payback period line (horizontal line at CAC level across LTV bar)
  const paybackY = yScale(__data.cac);

  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={height} style={{ overflow: 'visible' }}>
        <Group left={margin.left} top={margin.top}>
          {/* LTV bar with segments */}
          {segments.map((seg, i) => (
            <AnimatedElement
              key={`seg-${uid}-${i}`}
              animate={animate}
              element="rect"
              x={ltvX}
              y={seg.y}
              width={computedBarWidth}
              height={Math.max(0, seg.height)}
              rx={i === segments.length - 1 ? barRadius : 0}
              fill={seg.color}
              opacity={barOpacity}
              variants={barVariants}
              custom={i}
              onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
                handleMouseMove(e, i, { label: seg.label, value: `$${(seg.value / 1000).toFixed(1)}K` })
              }
              onMouseLeave={handleMouseLeave}
              style={{ cursor: 'pointer' }}
            />
          ))}

          {/* Segment labels on the LTV bar */}
          {segments.map((seg, i) => (
            <text
              key={`seg-label-${uid}-${i}`}
              x={ltvX + computedBarWidth / 2}
              y={seg.y + seg.height / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={tokens.colors.surface}
              fontSize={label.smallFontSize}
              fontFamily={label.fontFamily}
              fontWeight={500}
              pointerEvents="none"
            >
              ${(seg.value / 1000).toFixed(1)}K
            </text>
          ))}

          {/* LTV total label */}
          <text
            x={ltvX + computedBarWidth / 2}
            y={yScale(__data.ltv) - 8}
            textAnchor="middle"
            fill={label.fill}
            fontSize={label.fontSize}
            fontFamily={label.fontFamily}
            fontWeight={600}
          >
            ${(__data.ltv / 1000).toFixed(0)}K
          </text>

          {/* LTV bottom label */}
          <text
            x={ltvX + computedBarWidth / 2}
            y={innerHeight + 18}
            textAnchor="middle"
            fill={label.fill}
            fontSize={label.fontSize}
            fontFamily={label.fontFamily}
            fontWeight={600}
          >
            LTV
          </text>

          {/* CAC bar */}
          <AnimatedElement
            animate={animate}
            element="rect"
            x={cacX}
            y={yScale(__data.cac)}
            width={computedBarWidth}
            height={Math.max(0, cacBarHeight)}
            rx={barRadius}
            fill={cacColor}
            opacity={barOpacity}
            variants={barVariants}
            custom={3}
            onMouseMove={(e: React.MouseEvent<SVGRectElement>) =>
              handleMouseMove(e, segments.length, { label: 'CAC', value: `$${(__data.cac / 1000).toFixed(0)}K` })
            }
            onMouseLeave={handleMouseLeave}
            style={{ cursor: 'pointer' }}
          />

          {/* CAC value label */}
          <text
            x={cacX + computedBarWidth / 2}
            y={yScale(__data.cac) - 8}
            textAnchor="middle"
            fill={label.fill}
            fontSize={label.fontSize}
            fontFamily={label.fontFamily}
            fontWeight={600}
          >
            ${(__data.cac / 1000).toFixed(0)}K
          </text>

          {/* CAC bottom label */}
          <text
            x={cacX + computedBarWidth / 2}
            y={innerHeight + 18}
            textAnchor="middle"
            fill={label.fill}
            fontSize={label.fontSize}
            fontFamily={label.fontFamily}
            fontWeight={600}
          >
            CAC
          </text>

          {/* Payback period line across LTV bar */}
          <line
            x1={ltvX - 4}
            y1={paybackY}
            x2={ltvX + computedBarWidth + 4}
            y2={paybackY}
            stroke={paybackColor}
            strokeWidth={2}
            strokeDasharray="4,3"
          />
          <text
            x={ltvX + computedBarWidth + 8}
            y={paybackY + 4}
            fill={paybackColor}
            fontSize={label.smallFontSize}
            fontFamily={label.fontFamily}
            fontWeight={500}
          >
            Payback
          </text>

          {/* Right side: LTV:CAC ratio annotation */}
          <AnimatedElement
            animate={animate}
            element="g"
            variants={fadeVariants}
            custom={0}
          >
            <text
              x={metricsAreaX + (innerWidth - metricsAreaX) / 2}
              y={innerHeight * 0.15}
              textAnchor="middle"
              fill={annotation.fill}
              fontSize={annotation.fontSize}
              fontFamily={annotation.fontFamily}
              fontWeight={annotation.fontWeight}
            >
              {ltvCacRatio}x
            </text>
            <text
              x={metricsAreaX + (innerWidth - metricsAreaX) / 2}
              y={innerHeight * 0.15 + 20}
              textAnchor="middle"
              fill={label.mutedFill}
              fontSize={label.smallFontSize}
              fontFamily={label.fontFamily}
            >
              LTV : CAC
            </text>
          </AnimatedElement>

          {/* Metrics list */}
          {metrics.map((m, i) => {
            const metricY = innerHeight * 0.35 + i * 30;
            const cx = metricsAreaX + (innerWidth - metricsAreaX) / 2;

            return (
              <AnimatedElement
                key={`metric-${uid}-${i}`}
                animate={animate}
                element="g"
                variants={fadeVariants}
                custom={i + 1}
              >
                <text
                  x={cx}
                  y={metricY}
                  textAnchor="middle"
                  fill={label.fill}
                  fontSize={label.fontSize}
                  fontFamily={label.fontFamily}
                  fontWeight={600}
                >
                  {m.value}
                </text>
                <text
                  x={cx}
                  y={metricY + 14}
                  textAnchor="middle"
                  fill={metricLabel.fill}
                  fontSize={metricLabel.fontSize}
                  fontFamily={metricLabel.fontFamily}
                >
                  {m.label}
                </text>
              </AnimatedElement>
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
        </Group>
      </svg>
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
            <div>{data.value}</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
