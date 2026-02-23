import React from 'react';
import { scaleLinear } from '@visx/scale';
import { LinePath } from '@visx/shape';
import { curveMonotoneX } from '@visx/curve';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { useSeriesToggle } from '@core/hooks';
import { useChartLegend } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { InteractiveLegend } from '@core/components';
import { resolveData, getMonths, getYield, type CurveName } from './YieldCurveChart.data';
import type { YieldPoint } from './YieldCurveChart.data';
import { createYieldCurveStyles } from './YieldCurveChart.styles';
import { createYieldCurveChartMotion, lineDrawVariants as __lineDrawVariants_default, dotVariants as __dotVariants_default } from './YieldCurveChart.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

interface YieldTooltipData {
  curveName: string;
  maturity: string;
  yield_: number;
}

export function YieldCurveChart({
  width,
  height,
  animate = true,
  annotations, editorActive, selectedAnnotationId, onAnnotationSelect,
  styleOverrides, motionOverrides,
  externalData,
}: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createYieldCurveStyles,
    createMotion: createYieldCurveChartMotion,
    styleOverrides,
    motionOverrides,
  });

  const lineDrawVariants = (motionResult?.lineDrawVariants ?? __lineDrawVariants_default) as typeof __lineDrawVariants_default;
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;

  const { curves, curveNames, yDomain, maturityLabels, maturityMonths } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { margin, axis, grid, dot, label } = mergedStyles;
  const curveStyles = (mergedStyles as any).curves;

  const { hiddenSeries, toggleSeries, isVisible, visibleKeys } = useSeriesToggle(curveNames);
  const { chartWidth, chartHeight, flexDirection } = useChartLegend({ width, height, position: 'top' });
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<YieldTooltipData, string>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = chartWidth - margin.left - margin.right;
  const innerHeight = chartHeight - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({
    domain: [0, 370],
    range: [0, innerWidth],
  });

  const yScale = scaleLinear({
    domain: yDomain,
    range: [innerHeight, 0],
    nice: true,
  });

  const legendItems = curveNames.map((name) => ({
    key: name,
    label: curveStyles[name].label,
    color: curveStyles[name].color,
    shape: 'line' as const,
  }));

  return (
    <div style={{ display: 'flex', flexDirection, width, height }}>
      <InteractiveLegend
        items={legendItems}
        isVisible={isVisible}
        onToggle={toggleSeries}
        shape="line"
        position="top"
      />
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
          numTicksY={6}
          tickFormatX={((v: unknown) => {
            const idx = maturityMonths.indexOf(Number(v));
            return idx >= 0 ? maturityLabels[idx] : '';
          }) as (v: unknown) => string}
          tickFormatY={((v: unknown) => `${Number(v).toFixed(1)}%`) as (v: unknown) => string}
          onLabelTooltip={onLabelTooltip}
        >
            {/* Yield curves */}
            {curveNames.map((name, curveIndex) => {
              if (!isVisible(name)) return null;
              const data = curves[name];
              const style = curveStyles[name];

              return (
                <React.Fragment key={`curve-${uid}-${curveIndex}`}>
                  {/* Line */}
                  <LinePath
                    data={data}
                    x={(d) => xScale(getMonths(d)) ?? 0}
                    y={(d) => yScale(getYield(d)) ?? 0}
                    curve={curveMonotoneX}
                  >
                    {({ path }) => {
                      const d = path(data) || '';
                      return (
                        <AnimatedElement
                          animate={animate}
                          element="path"
                          d={d}
                          fill="none"
                          stroke={style.color}
                          strokeWidth={style.strokeWidth}
                          variants={lineDrawVariants}
                          custom={curveIndex}
                        />
                      );
                    }}
                  </LinePath>

                  {/* Dots at each maturity */}
                  {data.map((pt, j) => {
                    const cx = xScale(getMonths(pt)) ?? 0;
                    const cy = yScale(getYield(pt)) ?? 0;
                    const delay = curveIndex * 0.5 + j * 0.05 + 0.3;
                    const dotKey = `${name}-${j}`;

                    return (
                      <AnimatedElement
                        key={`dot-${uid}-${curveIndex}-${j}`}
                        animate={animate}
                        element="circle"
                        cx={cx}
                        cy={cy}
                        r={dot.radius}
                        fill={style.color}
                        opacity={hoveredKey === dotKey ? 1 : dot.opacity}
                        variants={dotVariants}
                        custom={delay}
                        onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                          handleMouseMove(e, dotKey, {
                            curveName: name,
                            maturity: pt.maturity,
                            yield_: pt.yield_,
                          })
                        }
                        onMouseLeave={handleMouseLeave}
                        style={{ cursor: 'pointer' }}
                      />
                    );
                  })}
                </React.Fragment>
              );
            })}

            {/* Annotations */}
            {annotations && annotations.length > 0 && (() => {
              const resolver: CoordinateResolver = {
                coordSystem: 'cartesian',
                innerWidth,
                innerHeight,
                resolveX: (v) => xScale(v as number) ?? null,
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
        </CartesianFrame>
        <AxisLabelTooltip tooltip={axisTooltip} />
        <ChartTooltip
          {...tooltipProps}
          tooltipStyle={tooltipStyle}
        >
          {(data) => (
            <>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.curveName}</div>
              <div>Maturity: {data.maturity}</div>
              <div>Yield: {data.yield_.toFixed(2)}%</div>
            </>
          )}
        </ChartTooltip>
      </div>
    </div>
  );
}
