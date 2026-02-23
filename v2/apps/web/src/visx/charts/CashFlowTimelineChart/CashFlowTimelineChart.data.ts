import type { ExportRow } from '@core/types';
import { findNumericColumn } from '@core/data';

export interface CashFlowDatum {
  year: number;
  cashFlow: number;
  discountedCF: number;
  cumulativeNPV: number;
}

const discountRate = 0.10;
const initialInvestment = -5000000;

const rawCashFlows = [
  initialInvestment,
  500000, 650000, 800000, 900000, 1000000,
  1100000, 1200000, 1300000, 1400000, 1500000,
];

let cumulativeNPV = 0;
export const cashFlowData: CashFlowDatum[] = rawCashFlows.map((cf, i) => {
  const discountFactor = Math.pow(1 + discountRate, i);
  const discountedCF = cf / discountFactor;
  cumulativeNPV += discountedCF;
  return {
    year: i,
    cashFlow: cf,
    discountedCF: Math.round(discountedCF),
    cumulativeNPV: Math.round(cumulativeNPV),
  };
});

export const totalNPV = cashFlowData[cashFlowData.length - 1].cumulativeNPV;

// IRR approximation
function computeIRR(cashFlows: number[]): number {
  let low = -0.5;
  let high = 2.0;
  for (let iter = 0; iter < 100; iter++) {
    const mid = (low + high) / 2;
    let npv = 0;
    for (let i = 0; i < cashFlows.length; i++) {
      npv += cashFlows[i] / Math.pow(1 + mid, i);
    }
    if (npv > 0) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}

export const irr = computeIRR(rawCashFlows);

// Find NPV breakeven year (where cumulative NPV crosses 0)
export const npvBreakevenYear = cashFlowData.find((d) => d.cumulativeNPV >= 0)?.year ?? 10;

export const xDomain = cashFlowData.map((d) => `Year ${d.year}`);

const allValues = cashFlowData.map((d) => d.cashFlow);
const maxVal = Math.max(...allValues);
const minVal = Math.min(...allValues);
export const yDomain: [number, number] = [minVal * 1.15, maxVal * 1.15];

export function toExportRows(): ExportRow[] {
  return cashFlowData.map((d) => ({
    Year: d.year,
    'Cash Flow ($)': d.cashFlow,
    'Discounted CF ($)': d.discountedCF,
    'Cumulative NPV ($)': d.cumulativeNPV,
  }));
}

export function fromExportRows(rows: ExportRow[]): CashFlowDatum[] {
  if (!rows.length) return [];
  const yearCol = findNumericColumn(rows, ['year', 'period', 'time']);
  const cfCol = findNumericColumn(rows, ['cash flow', 'cashflow', 'cf', 'amount', 'flow']);
  const dcfCol = findNumericColumn(rows, ['discounted', 'dcf', 'discounted cf', 'present value']);
  const npvCol = findNumericColumn(rows, ['cumulative', 'npv', 'cumulative npv', 'running']);
  return rows.map(row => ({
    year: yearCol ? Number(row[yearCol]) || 0 : 0,
    cashFlow: cfCol ? Number(row[cfCol]) || 0 : 0,
    discountedCF: dcfCol ? Number(row[dcfCol]) || 0 : 0,
    cumulativeNPV: npvCol ? Number(row[npvCol]) || 0 : 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : cashFlowData;
  const allValues = data.map((d) => d.cashFlow);
  const maxVal = Math.max(...allValues);
  const minVal = Math.min(...allValues);
  return {
    cashFlowData: data,
    totalNPV: data[data.length - 1].cumulativeNPV,
    npvBreakevenYear: data.find((d) => d.cumulativeNPV >= 0)?.year ?? 10,
    xDomain: data.map((d) => `Year ${d.year}`),
    yDomain: [minVal * 1.15, maxVal * 1.15],
  };
}
