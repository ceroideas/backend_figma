import React from 'react';
import { scaleBand, scaleLinear } from '@visx/scale';
import { useChartSetup } from '@core/hooks';
import { useChartTooltip } from '@core/hooks';
import { ChartTooltip } from '@core/components';
import { AnimatedElement } from '@core/components';
import { CartesianFrame } from '@core/components';
import { useAxisLabelTooltip, AxisLabelTooltip } from '@core/axes';
import { getDepartment, getSalary, resolveData } from './BeeswarmPlot.data';
import type { BeeswarmDatum } from './BeeswarmPlot.data';
import { createBeeswarmStyles } from './BeeswarmPlot.styles';
import { createBeeswarmPlotMotion, dotVariants as __dotVariants_default } from './BeeswarmPlot.motion';
import type { ChartProps, ExportRow } from '@core/types';
import type { CoordinateResolver } from '@core/types';
import { AnnotationLayer } from '@core/components';

export function BeeswarmPlot({ width, height, animate = true, annotations, editorActive, selectedAnnotationId, onAnnotationSelect, styleOverrides, motionOverrides, externalData }: ChartProps) {
  const { tokens, mergedStyles, motionResult, tooltipStyle, uid } = useChartSetup({
    createStyles: createBeeswarmStyles,
    createMotion: createBeeswarmPlotMotion,
    styleOverrides,
    motionOverrides,
  });
  const dotVariants = (motionResult?.dotVariants ?? __dotVariants_default) as typeof __dotVariants_default;
  const { beeswarmData: __data, departments: depts, salaryDomain } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );
  const { margin, axis, grid, dot, departmentColors } = mergedStyles;
  const { hoveredKey, handleMouseMove, handleMouseLeave, tooltipProps } =
    useChartTooltip<{ department: string; salary: number }>();
  const { axisTooltip, onLabelTooltip, markTouch } = useAxisLabelTooltip();

  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  if (innerWidth <= 0 || innerHeight <= 0) return null;

  const xScale = scaleLinear({
    domain: salaryDomain,
    range: [0, innerWidth],
    nice: true,
  });

  const yScale = scaleBand({
    domain: depts,
    range: [0, innerHeight],
    padding: 0.3,
  });

  const bandHeight = yScale.bandwidth();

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
        showGridColumns
        numTicksX={6}
        tickFormatX={((v: unknown) => `$${v}k`) as (v: unknown) => string}
        onLabelTooltip={onLabelTooltip}
      >
          {__data.map((d: BeeswarmDatum, i: number) => {
            const dept = getDepartment(d);
            const salary = getSalary(d);
            const cx = xScale(salary) ?? 0;
            const bandY = yScale(dept) ?? 0;
            const cy = bandY + bandHeight / 2 + d.yOffset * (dot.radius * 2.2);
            const color = departmentColors[dept] ?? tokens.colors.series.blue;
            const isHovered = hoveredKey === i;

            return (
              <AnimatedElement
                key={`beeswarm-${uid}-${d.id}`}
                animate={animate}
                element="circle"
                cx={cx}
                cy={cy}
                r={dot.radius}
                fill={color}
                fillOpacity={isHovered ? 1 : dot.opacity}
                stroke={dot.stroke}
                strokeWidth={isHovered ? 2 : dot.strokeWidth}
                variants={dotVariants}
                custom={i}
                onMouseMove={(e: React.MouseEvent<SVGCircleElement>) =>
                  handleMouseMove(e, i, { department: dept, salary })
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
                if (typeof v === 'number') return xScale(v) ?? null;
                return null;
              },
              resolveY: (v) => {
                if (typeof v === 'string') {
                  const bandY = yScale(v);
                  return bandY != null ? bandY + bandHeight / 2 : null;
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
      </CartesianFrame>
      <AxisLabelTooltip tooltip={axisTooltip} />
      <ChartTooltip
        {...tooltipProps}
        tooltipStyle={tooltipStyle}
      >
        {(data) => (
          <>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.department}</div>
            <div>Salary: ${data.salary}k</div>
          </>
        )}
      </ChartTooltip>
    </div>
  );
}
