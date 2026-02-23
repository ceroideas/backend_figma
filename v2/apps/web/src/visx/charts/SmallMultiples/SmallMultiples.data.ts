import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn } from '@core/data';

export interface SmallMultipleDatum {
  category: string;
  month: string;
  value: number;
}

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const categories = [
  'Electronics',
  'Clothing',
  'Food',
  'Books',
  'Sports',
  'Home',
  'Beauty',
  'Toys',
  'Garden',
];

// Each category has a distinct trend pattern
const trendData: Record<string, number[]> = {
  // Steady growth
  Electronics: [45, 48, 52, 58, 63, 70, 76, 82, 90, 98, 108, 120],
  // Seasonal (summer peak)
  Clothing:    [60, 55, 50, 58, 72, 95, 110, 105, 85, 65, 55, 70],
  // Stable with slight growth
  Food:        [80, 82, 78, 81, 83, 85, 84, 86, 88, 87, 90, 92],
  // Gradual decline
  Books:       [90, 85, 82, 78, 72, 68, 65, 60, 55, 50, 48, 45],
  // Spike in Q2 then stabilize
  Sports:      [30, 35, 55, 120, 140, 130, 95, 75, 60, 55, 50, 48],
  // Flat with minor fluctuation
  Home:        [65, 68, 63, 66, 64, 67, 62, 65, 68, 63, 66, 64],
  // Strong late-year growth
  Beauty:      [25, 28, 30, 32, 35, 40, 48, 58, 72, 90, 110, 135],
  // Holiday-driven U-shape
  Toys:        [95, 60, 40, 30, 25, 20, 22, 28, 45, 70, 105, 150],
  // Spring/summer seasonal
  Garden:      [15, 25, 55, 85, 110, 120, 115, 95, 65, 35, 18, 12],
};

export const smallMultiplesData: SmallMultipleDatum[] = categories.flatMap((category) =>
  months.map((month, i) => ({
    category,
    month,
    value: trendData[category][i],
  })),
);

export const getCategory = (d: SmallMultipleDatum) => d.category;
export const getMonth = (d: SmallMultipleDatum) => d.month;
export const getValue = (d: SmallMultipleDatum) => d.value;

export function getDataForCategory(category: string): SmallMultipleDatum[] {
  return smallMultiplesData.filter((d) => d.category === category);
}

export function toExportRows(): ExportRow[] {
  return smallMultiplesData.map((d) => ({
    Category: d.category,
    Month: d.month,
    'Revenue ($k)': d.value,
  }));
}

export function fromExportRows(rows: ExportRow[]): SmallMultipleDatum[] {
  if (!rows.length) return [];
  const labelKey = findStringColumn(rows, ['category', 'name', 'label', 'group', 'type']);
  const valueKey = findNumericColumn(rows, ['value', 'amount', 'count', 'total', 'score', 'size']);
  if (!labelKey || !valueKey) return [];
  return rows.map(row => ({
    category: String(row[labelKey] ?? ''),
    value: Number(row[valueKey] ?? 0) || 0,
    month: '',
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : smallMultiplesData;
  const resolvedCategories = extRows
    ? [...new Set(data.map(getCategory))]
    : categories;

  function getDataForCategoryFromData(category: string): SmallMultipleDatum[] {
    return data.filter((d) => d.category === category);
  }

  return {
    smallMultiplesData: data,
    categories: resolvedCategories,
    getDataForCategory: extRows ? getDataForCategoryFromData : getDataForCategory,
  };
}
