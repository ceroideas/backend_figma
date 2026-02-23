import React from 'react';
import { getValue, getLabel, resolveData } from './DonutChart.data';
import { createDonutStyles } from './DonutChart.styles';
import { createDonutChartMotion, arcVariants as defaultArcVariants, centerTextVariants as defaultCenterVariants } from './DonutChart.motion';
import { ArcChartTemplate } from '@core/templates';
import { useTheme } from '@core/theme';
import type { ChartProps, ExportRow } from '@core/types';

export function DonutChart(props: ChartProps) {
  const { externalData } = props;

  const { donutData, total } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { tokens, chartTheme } = useTheme();
  const styles = React.useMemo(() => createDonutStyles(tokens, chartTheme), [tokens, chartTheme]);

  // Compute visible total for center text
  const visibleTotal = donutData.reduce((sum, d) => sum + getValue(d), 0);
  const isPercentage = Math.abs(visibleTotal - 100) < 5;
  const isExternal = !!externalData;

  // Format center: show % only when data looks like percentages, otherwise raw total
  const centerText = isPercentage
    ? `${Math.round(visibleTotal)}%`
    : visibleTotal >= 1000
      ? `${(visibleTotal / 1000).toFixed(1)}k`
      : `${Math.round(visibleTotal)}`;
  const centerSubText = isExternal
    ? 'Total'
    : isPercentage
      ? 'Market Share'
      : 'Total';

  return (
    <ArcChartTemplate
      {...props}
      data={donutData}
      valueAccessor={getValue}
      labelAccessor={getLabel}
      innerRadiusRatio={styles.innerRadiusRatio}
      padAngle={styles.padAngle}
      cornerRadius={styles.cornerRadius}
      hoverExpansion={6}
      padding={0}
      showSliceLabels
      labelThreshold={5}
      labelStyle={styles.label}
      showCenterText
      centerText={centerText}
      centerSubText={centerSubText}
      centerLabelStyle={styles.centerLabel}
      centerSubStyle={styles.centerSub}
      showLegend
      legendPosition="right"
      enableSeriesToggle
      sliceColors={Object.values(styles.sliceColors) as string[]}
      createStyles={createDonutStyles}
      createMotion={createDonutChartMotion}
      arcVariantsKey="arcVariants"
      arcVariantsDefault={defaultArcVariants}
      centerTextVariantsKey="centerTextVariants"
      centerTextVariantsDefault={defaultCenterVariants}
      renderTooltip={(data) => (
        <>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
          <div>Value: {data.value}</div>
          <div>Percentage: {data.percentage}%</div>
        </>
      )}
    />
  );
}
