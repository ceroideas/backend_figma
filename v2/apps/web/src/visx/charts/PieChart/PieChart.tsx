import React from 'react';
import { getCategory, getAmount, resolveData } from './PieChart.data';
import { createPieStyles } from './PieChart.styles';
import { createPieChartMotion, pieSliceVariants as defaultArcVariants } from './PieChart.motion';
import { ArcChartTemplate } from '@core/templates';
import { useTheme } from '@core/theme';
import type { ChartProps, ExportRow } from '@core/types';

export function PieChart(props: ChartProps) {
  const { width, height, externalData } = props;

  const { expenseData, totalAmount } = React.useMemo(
    () => resolveData(externalData as ExportRow[] | undefined),
    [externalData],
  );

  const { tokens, chartTheme } = useTheme();
  const styles = React.useMemo(() => createPieStyles(tokens, chartTheme), [tokens, chartTheme]);

  return (
    <ArcChartTemplate
      {...props}
      data={expenseData}
      valueAccessor={getAmount}
      labelAccessor={getCategory}
      innerRadiusRatio={0}
      padAngle={styles.pie.padAngle}
      cornerRadius={styles.pie.cornerRadius}
      padding={20}
      showSliceLabels
      labelThreshold={5}
      labelStyle={styles.label}
      showLegend
      legendPosition="right"
      enableSeriesToggle
      sliceColors={styles.sliceColors as unknown as string[]}
      createStyles={createPieStyles}
      createMotion={createPieChartMotion}
      arcVariantsKey="pieSliceVariants"
      arcVariantsDefault={defaultArcVariants}
      renderTooltip={(data) => (
        <>
          <div style={{ fontWeight: 600, marginBottom: 4 }}>{data.label}</div>
          <div>Amount: ${data.value.toLocaleString()}</div>
          <div>Percentage: {data.percentage.toFixed(1)}%</div>
        </>
      )}
    />
  );
}
