import type { ExportRow } from '@core/types';
import { findStringColumn, numericColumns } from '@core/data';

export interface PaybackDatum {
  month: number;
  cumulativeCashFlow: number;
}

const initialInvestment = -500000;
const monthlyCashFlows = [
  -500000, -460000, -420000, -375000, -325000, -270000,
  -210000, -150000, -95000, -45000, -5000, 30000,
  70000, 115000, 165000, 220000, 280000, 345000,
  415000, 490000, 570000, 660000, 755000, 860000,
];

export const paybackData: PaybackDatum[] = monthlyCashFlows.map((cf, i) => ({
  month: i,
  cumulativeCashFlow: cf,
}));

// Find exact payback month (where cumulative crosses zero)
export const paybackMonth = (() => {
  for (let i = 1; i < paybackData.length; i++) {
    if (paybackData[i - 1].cumulativeCashFlow < 0 && paybackData[i].cumulativeCashFlow >= 0) {
      // Linear interpolation for precise crossing
      const prev = paybackData[i - 1];
      const curr = paybackData[i];
      const fraction = -prev.cumulativeCashFlow / (curr.cumulativeCashFlow - prev.cumulativeCashFlow);
      return prev.month + fraction;
    }
  }
  return 14;
})();

export const xDomain: [number, number] = [0, 24];
export const yDomain: [number, number] = [
  Math.min(...monthlyCashFlows) * 1.1,
  Math.max(...monthlyCashFlows) * 1.1,
];

export { initialInvestment };

export function toExportRows(): ExportRow[] {
  return paybackData.map((d) => ({
    Month: d.month,
    'Cumulative Cash Flow ($)': d.cumulativeCashFlow,
  }));
}

export function fromExportRows(rows: ExportRow[]): PaybackDatum[] {
  if (!rows.length) return [];
  const numCols = numericColumns(rows);
  const strCol = findStringColumn(rows);
  if (numCols.length < 2) return [];
  return rows.map(row => ({

    month: Number(row[numCols[0]] ?? 0),
    cumulativeCashFlow: Number(row[numCols[1]] ?? 0),

  } as PaybackDatum));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : paybackData;
  const cashFlows = data.map(d => d.cumulativeCashFlow);

  // Compute payback month from data
  let computedPaybackMonth = 14;
  for (let i = 1; i < data.length; i++) {
    if (data[i - 1].cumulativeCashFlow < 0 && data[i].cumulativeCashFlow >= 0) {
      const prev = data[i - 1];
      const curr = data[i];
      const fraction = -prev.cumulativeCashFlow / (curr.cumulativeCashFlow - prev.cumulativeCashFlow);
      computedPaybackMonth = prev.month + fraction;
      break;
    }
  }

  const maxMonth = data.length > 0 ? Math.max(...data.map(d => d.month)) : 24;

  return {
    paybackData: data,
    paybackMonth: computedPaybackMonth,
    xDomain: [0, maxMonth] as [number, number],
    yDomain: [
      Math.min(...cashFlows) * 1.1,
      Math.max(...cashFlows) * 1.1,
    ] as [number, number],
  };
}
