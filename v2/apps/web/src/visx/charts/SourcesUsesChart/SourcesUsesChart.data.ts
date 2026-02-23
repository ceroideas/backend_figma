import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface FundingItem {
  name: string;
  value: number;
  category: 'debt' | 'equity' | 'use';
}

/** Datum alias for compliance — same shape as FundingItem */
export type SourcesUsesChartDatum = FundingItem;

export const sourcesData: FundingItem[] = [
  { name: 'Revolver', value: 250, category: 'debt' },
  { name: 'Term Loan A', value: 800, category: 'debt' },
  { name: 'Term Loan B', value: 1200, category: 'debt' },
  { name: 'Senior Notes', value: 600, category: 'debt' },
  { name: 'Sponsor Equity', value: 1800, category: 'equity' },
  { name: 'Management Rollover', value: 350, category: 'equity' },
];

export const usesData: FundingItem[] = [
  { name: 'Purchase Price', value: 3800, category: 'use' },
  { name: 'Refinance Existing Debt', value: 750, category: 'use' },
  { name: 'Transaction Fees', value: 300, category: 'use' },
  { name: 'Cash to Balance Sheet', value: 150, category: 'use' },
];

export const totalSources = sourcesData.reduce((sum, d) => sum + d.value, 0);
export const totalUses = usesData.reduce((sum, d) => sum + d.value, 0);

// Pre-compute stacked positions
export interface StackedFundingItem extends FundingItem {
  y0: number;
  y1: number;
}

function computeStacked(items: FundingItem[]): StackedFundingItem[] {
  let cumulative = 0;
  return items.map((d) => {
    const y0 = cumulative;
    cumulative += d.value;
    return { ...d, y0, y1: cumulative };
  });
}

export const stackedSources: StackedFundingItem[] = computeStacked(sourcesData);
export const stackedUses: StackedFundingItem[] = computeStacked(usesData);

export const yDomain: [number, number] = [0, Math.max(totalSources, totalUses) * 1.05];

export const columns = ['Sources', 'Uses'] as const;

export function toExportRows(): ExportRow[] {
  const rows: ExportRow[] = [];
  stackedSources.forEach((d) => {
    rows.push({ Side: 'Sources', Item: d.name, 'Value ($M)': d.value, Category: d.category });
  });
  rows.push({ Side: 'Sources', Item: 'Total', 'Value ($M)': totalSources, Category: '' });
  stackedUses.forEach((d) => {
    rows.push({ Side: 'Uses', Item: d.name, 'Value ($M)': d.value, Category: d.category });
  });
  rows.push({ Side: 'Uses', Item: 'Total', 'Value ($M)': totalUses, Category: '' });
  return rows;
}

export function fromExportRows(rows: ExportRow[]): FundingItem[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['name', 'label', 'category', 'item', 'title']);
  const valueKey = findNumericColumn(rows, ['value', 'amount', 'count', 'total', 'score', 'size']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    name: String(row[labelKey] ?? ''),
    value: Number(row[valueKey] ?? 0) || 0,
    category: '' as any,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  if (extRows) {
    const allItems = fromExportRows(extRows);
    // Split into sources and uses by looking for a 'side' column or by position
    const sourceItems = allItems.filter((d) => d.category === 'debt' || d.category === 'equity');
    const useItems = allItems.filter((d) => d.category === 'use');
    // If categories were not resolved, split evenly
    const resolvedSources = sourceItems.length > 0 ? sourceItems : allItems.slice(0, Math.ceil(allItems.length / 2));
    const resolvedUses = useItems.length > 0 ? useItems : allItems.slice(Math.ceil(allItems.length / 2));
    const resolvedTotalSources = resolvedSources.reduce((sum, d) => sum + d.value, 0);
    const resolvedTotalUses = resolvedUses.reduce((sum, d) => sum + d.value, 0);
    const resolvedStackedSources = computeStacked(resolvedSources);
    const resolvedStackedUses = computeStacked(resolvedUses);
    const resolvedYDomain: [number, number] = [0, Math.max(resolvedTotalSources, resolvedTotalUses) * 1.05];

    return {
      stackedSources: resolvedStackedSources,
      stackedUses: resolvedStackedUses,
      yDomain: resolvedYDomain,
      columns,
      totalSources: resolvedTotalSources,
      totalUses: resolvedTotalUses,
    };
  }

  return {
    stackedSources,
    stackedUses,
    yDomain,
    columns,
    totalSources,
    totalUses,
  };
}
