import React from 'react';
import { resolveData, getValue, getMax, getLabel, getUnit } from './SemiCircleChart.data';
import { createSemiCircleStyles } from './SemiCircleChart.styles';
import { createSemiCircleChartMotion, arcVariants as defaultArcVariants, centerTextVariants as defaultCenterVariants } from './SemiCircleChart.motion';
import { ArcChartTemplate } from '@core/templates';
import { AnimatedElement } from '@core/components';
import { useTheme } from '@core/theme';
import type { ChartProps, ExportRow } from '@core/types';
import type { Variants } from 'framer-motion';

export function SemiCircleChart(props: ChartProps) {
  const { width, height, externalData } = props;

  const { semiCircleData } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { tokens, chartTheme } = useTheme();
  const styles = React.useMemo(() => createSemiCircleStyles(tokens, chartTheme), [tokens, chartTheme]);

  const value = getValue(semiCircleData);
  const max = getMax(semiCircleData);
  const percentage = Math.round((value / max) * 1000) / 10;

  // Two-item data: filled + empty background
  const pieData = [
    { value, isFilled: true },
    { value: max - value, isFilled: false },
  ];

  // Compute centerYRatio for semicircle visual balance
  const margin = styles.margin;
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;
  const centerYRatio = (margin.top + innerHeight * 0.75) / height;

  return (
    <ArcChartTemplate
      {...props}
      data={pieData}
      valueAccessor={(d: { value: number }) => d.value}
      labelAccessor={() => getLabel(semiCircleData)}
      innerRadiusRatio={0.7}
      startAngle={-Math.PI / 2}
      endAngle={Math.PI / 2}
      padAngle={0}
      cornerRadius={0}
      padding={0}
      centerYRatio={centerYRatio}
      showSliceLabels={false}
      showCenterText
      centerText={`${value}${getUnit(semiCircleData)}`}
      centerSubText={getLabel(semiCircleData)}
      centerLabelStyle={styles.centerLabel}
      centerSubStyle={styles.centerSub}
      showLegend={false}
      enableSeriesToggle={false}
      sliceColors={[styles.fillColor, styles.backgroundArcColor]}
      createStyles={createSemiCircleStyles}
      createMotion={createSemiCircleChartMotion}
      arcVariantsKey="arcVariants"
      arcVariantsDefault={defaultArcVariants}
      centerTextVariantsKey="centerTextVariants"
      centerTextVariantsDefault={defaultCenterVariants}
      fillOverride={(d: { isFilled: boolean }, _i: number, defaultFill: string) =>
        d.isFilled ? styles.fillColor : styles.backgroundArcColor
      }
      renderArc={(arc, i, pathData, fill, arcVariants, ctx) => {
        if (arc.data.isFilled) {
          return (
            <g key={`arc-${ctx.uid}-${i}`}>
              <AnimatedElement
                animate={ctx.animate}
                element="path"
                d={pathData}
                fill={fill}
                variants={arcVariants}
                style={{ transformOrigin: '0px 0px', cursor: 'pointer' }}
                onMouseMove={(e: React.MouseEvent<SVGPathElement>) =>
                  ctx.handleMouseMove(e, 0, { label: getLabel(semiCircleData), value, percentage })
                }
                onMouseLeave={ctx.handleMouseLeave}
              />
            </g>
          );
        }
        return (
          <g key={`arc-${ctx.uid}-${i}`}>
            <path d={pathData} fill={fill} />
          </g>
        );
      }}
      renderTooltip={(data) => (
        <>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
          <div>Value: {data.value} ({data.percentage}%)</div>
        </>
      )}
    />
  );
}
