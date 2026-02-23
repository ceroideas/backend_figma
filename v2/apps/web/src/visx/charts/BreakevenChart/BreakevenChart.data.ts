import type { ExportRow } from '@core/types';
import { findNumericColumn, numericColumns } from '@core/data';

export interface BreakevenPoint {
  units: number;
  fixedCost: number;
  totalCost: number;
  revenue: number;
}

/** D1 — Datum alias for compliance */
export interface BreakevenChartDatum extends BreakevenPoint {}

const fixedCost = 500000;
const variableCostPerUnit = 80;
const pricePerUnit = 150;
const maxUnits = 10000;
const step = 500;

export const breakevenUnits = Math.ceil(fixedCost / (pricePerUnit - variableCostPerUnit));

export const breakevenData: BreakevenPoint[] = [];
for (let u = 0; u <= maxUnits; u += step) {
  breakevenData.push({
    units: u,
    fixedCost,
    totalCost: fixedCost + variableCostPerUnit * u,
    revenue: pricePerUnit * u,
  });
}

export const xDomain: [number, number] = [0, maxUnits];
export const yDomain: [number, number] = [0, 2000000];

export const breakevenRevenue = pricePerUnit * breakevenUnits;

export function toExportRows(): ExportRow[] {
  return breakevenData.map((d) => ({
    'Units Sold': d.units,
    'Fixed Costs ($)': d.fixedCost,
    'Total Costs ($)': d.totalCost,
    'Revenue ($)': d.revenue,
    'Profit / Loss ($)': d.revenue - d.totalCost,
  }));
}

export function fromExportRows(rows: ExportRow[]): BreakevenPoint[] {
  if (!rows.length) return [];
  const unitsCol = findNumericColumn(rows, ['units', 'quantity', 'volume', 'units sold']);
  const fixedCol = findNumericColumn(rows, ['fixed', 'fixed cost', 'fixed costs']);
  const totalCol = findNumericColumn(rows, ['total cost', 'total costs', 'total']);
  const revenueCol = findNumericColumn(rows, ['revenue', 'sales', 'income']);
  // Fallback: use positional numeric columns
  const nums = numericColumns(rows);
  const col0 = unitsCol ?? nums[0] ?? '';
  const col1 = fixedCol ?? nums[1] ?? '';
  const col2 = totalCol ?? nums[2] ?? '';
  const col3 = revenueCol ?? nums[3] ?? '';
  return rows.map(row => ({
    units: Number(row[col0] ?? 0) || 0,
    fixedCost: Number(row[col1] ?? 0) || 0,
    totalCost: Number(row[col2] ?? 0) || 0,
    revenue: Number(row[col3] ?? 0) || 0,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : breakevenData;
  const units = data.map((d) => d.units);
  const allValues = data.flatMap((d) => [d.fixedCost, d.totalCost, d.revenue]);
  const derivedXDomain: [number, number] = [Math.min(...units), Math.max(...units)];
  const derivedYDomain: [number, number] = [0, Math.max(...allValues) * 1.1];
  // Approximate breakeven: first point where revenue >= totalCost
  const bepPoint = data.find((d) => d.revenue >= d.totalCost);
  const derivedBreakevenUnits = bepPoint ? bepPoint.units : breakevenUnits;
  const derivedBreakevenRevenue = bepPoint ? bepPoint.revenue : breakevenRevenue;
  return {
    breakevenData: data,
    xDomain: derivedXDomain,
    yDomain: derivedYDomain,
    breakevenUnits: derivedBreakevenUnits,
    breakevenRevenue: derivedBreakevenRevenue,
  };
}
