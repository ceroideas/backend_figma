import React from 'react';
import { LinePath, AreaClosed } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { scaleLinear, scalePoint } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { resolveData } from './VolatilityConeChart.data';
import type { VolConeDatum } from './VolatilityConeChart.data';
import { createVolatilityConeStyles } from './VolatilityConeChart.styles';
import { createVolatilityConeChartMotion, bandVariants as __bandVariants_default, dotVariants as __dotVariants_default } from './VolatilityConeChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function VolatilityConeChart({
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
    createStyles: createVolatilityConeStyles,
    createMotion: createVolatilityConeChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const bandVariants = (motionResult?.bandVariants ?? __bandVariants_default) as typeof __bandVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;

  const { volConeData: __data, yDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, bandOuter, bandInner, lineP10, lineP25, lineP50, lineP75, lineP90, currentDot, percentileLabel, legend } = mergedStyles;

  const { hoveredIndex, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ period: string; current: number; p10: number; p25: number; p50: number; p75: number; p90: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const periods = __data.map((d) => d.period);

  const xScale = scalePoint({
    domain: periods,
    range: [0, innerWidth],
    padding: 0.5,
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const xAcc = (d: VolConeDatum) => xScale(d.period) ?? 0;

  const formatPct = (v: number | { valueOf(): number }) => {
    const n = typeof v === 'number' ? v : Number(v.valueOf());
    return `${n.toFixed(0)}%`;
  };

  const percentileLines = [
    { key: 'p10', get: (d: VolConeDatum) => d.p10, style: lineP10, label: '10th' },
    { key: 'p25', get: (d: VolConeDatum) => d.p25, style: lineP25, label: '25th' },
    { key: 'p50', get: (d: VolConeDatum) => d.p50, style: lineP50, label: 'Median' },
    { key: 'p75', get: (d: VolConeDatum) => d.p75, style: lineP75, label: '75th' },
    { key: 'p90', get: (d: VolConeDatum) => d.p90, style: lineP90, label: '90th' },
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
        numTicksY={6}
        tickFormatY={formatPct as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
          {/* Outer band: P10-P90 */}
          <AnimatedElement
            animate={animate}
            element="g"
            variants={bandVariants}
            custom={0.2}
          >
            <AreaClosed
              data={__data}
              x={xAcc}
              y0={(d) => yScale(d.p10) ?? 0}
              y1={(d) => yScale(d.p90) ?? 0}
              yScale={yScale}
              curve={curveMonotoneX}
              fill={bandOuter.fill}
              fillOpacity={bandOuter.fillOpacity}
            />
          </AnimatedElement>

          {/* Inner band: P25-P75 */}
          <AnimatedElement
            animate={animate}
            element="g"
            variants={bandVariants}
            custom={0.4}
          >
            <AreaClosed
              data={__data}
              x={xAcc}
              y0={(d) => yScale(d.p25) ?? 0}
              y1={(d) => yScale(d.p75) ?? 0}
              yScale={yScale}
              curve={curveMonotoneX}
              fill={bandInner.fill}
              fillOpacity={bandInner.fillOpacity}
            />
          </AnimatedElement>

          {/* Percentile lines */}
          {percentileLines.map((pl) => (
            <LinePath
              key={`line-${uid}-${pl.key}`}
              data={__data}
              x={xAcc}
              y={(d) => yScale(pl.get(d)) ?? 0}
              curve={curveMonotoneX}
              stroke={pl.style.stroke}
              strokeWidth={pl.style.strokeWidth}
              strokeDasharray={pl.style.strokeDasharray}
              opacity={pl.style.opacity}
            />
          ))}

          {/* Percentile labels at right edge */}
          {percentileLines.map((pl) => {
            const lastD = __data[__data.length - 1];
            const y = yScale(pl.get(lastD)) ?? 0;
            return (
              <text
                key={`plabel-${uid}-${pl.key}`}
                x={innerWidth + 6}
                y={y}
                dominantBaseline="central"
                fill={percentileLabel.fill}
                fontSize={percentileLabel.fontSize}
                fontFamily={percentileLabel.fontFamily}
              >
                {pl.label}
              </text>
            );
          })}

          {/* Current volatility dots */}
          {__data.map((d, i) => {
            const cx = xAcc(d);
            const cy = yScale(d.current) ?? 0;
            return (
              <AnimatedElement
                key={`dot-${uid}-${i}`}
                animate={animate}
                element="circle"
                cx={cx}
                cy={cy}
                r={currentDot.r}
                fill={currentDot.fill}
                stroke={currentDot.stroke}
                strokeWidth={currentDot.strokeWidth}
                variants={dotVariants}
                custom={i}
                onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                  handleMouseMove(e, i, {
                    period: d.period,
                    current: d.current,
                    p10: d.p10,
                    p25: d.p25,
                    p50: d.p50,
                    p75: d.p75,
                    p90: d.p90,
                  })
                }
                onMouseLeave={handleMouseLeave}
                style={{ cursor: 'pointer' }}
              />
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
                  return xScale(v) ?? null;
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

          {/* Legend */}
          <g transform={`translate(8, 0)`}>
            <g transform="translate(0, 0)">
              <circle cx={5} cy={0} r={4} fill={currentDot.fill} stroke={currentDot.stroke} strokeWidth={1} />
              <text x={14} y={4} fontSize={legend.fontSize} fill={legend.fill} fontFamily={legend.fontFamily}>
                Current
              </text>
            </g>
            <g transform="translate(70, 0)">
              <rect x={0} y={-5} width={14} height={10} rx={2} fill={bandInner.fill} fillOpacity={bandInner.fillOpacity} />
              <text x={20} y={4} fontSize={legend.fontSize} fill={legend.fill} fontFamily={legend.fontFamily}>
                25th-75th
              </text>
            </g>
            <g transform="translate(155, 0)">
              <rect x={0} y={-5} width={14} height={10} rx={2} fill={bandOuter.fill} fillOpacity={bandOuter.fillOpacity} />
              <text x={20} y={4} fontSize={legend.fontSize} fill={legend.fill} fontFamily={legend.fontFamily}>
                10th-90th
              </text>
            </g>
          </g>
      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.period}</div>
            <div>Current: {data.current.toFixed(1)}%</div>
            <div style={{ fontSize: 11, color: tokens.colors.textMuted, marginTop: 2 }}>
              P10: {data.p10.toFixed(1)}% · P25: {data.p25.toFixed(1)}%
            </div>
            <div style={{ fontSize: 11, color: tokens.colors.textMuted }}>
              P50: {data.p50.toFixed(1)}% · P75: {data.p75.toFixed(1)}%
            </div>
            <div style={{ fontSize: 11, color: tokens.colors.textMuted }}>
              P90: {data.p90.toFixed(1)}%
            </div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
