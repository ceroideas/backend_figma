import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface CompetitorDatum {
  name: string;
  price: number;     // 1-10 (Low → Premium)
  quality: number;   // 1-10 (Low → High)
  marketShare: number; // percentage
  isOwn: boolean;
}

export const competitorData: CompetitorDatum[] = [
  { name: 'Our Company', price: 7, quality: 8.5, marketShare: 18, isOwn: true },
  { name: 'MegaCorp', price: 9, quality: 9, marketShare: 25, isOwn: false },
  { name: 'ValueMax', price: 3, quality: 5, marketShare: 12, isOwn: false },
  { name: 'TechPro', price: 8, quality: 7, marketShare: 15, isOwn: false },
  { name: 'BudgetKing', price: 2, quality: 3, marketShare: 8, isOwn: false },
  { name: 'Prestige+', price: 9.5, quality: 9.5, marketShare: 6, isOwn: false },
  { name: 'EconoLine', price: 3.5, quality: 6, marketShare: 10, isOwn: false },
  { name: 'NicheWorks', price: 6, quality: 9, marketShare: 4, isOwn: false },
  { name: 'GlobeTrade', price: 5, quality: 4.5, marketShare: 7, isOwn: false },
  { name: 'StartupX', price: 4.5, quality: 7.5, marketShare: 3, isOwn: false },
];

export const quadrantLabels = [
  { label: 'Budget', x: 0.18, y: 0.82 },
  { label: 'Value', x: 0.18, y: 0.18 },
  { label: 'Niche', x: 0.82, y: 0.82 },
  { label: 'Premium', x: 0.82, y: 0.18 },
];

export const priceDomain: [number, number] = [0, 11];
export const qualityDomain: [number, number] = [0, 11];
export const shareDomain: [number, number] = [2, 28];

export const getName = (d: CompetitorDatum) => d.name;
export const getPrice = (d: CompetitorDatum) => d.price;
export const getQuality = (d: CompetitorDatum) => d.quality;
export const getShare = (d: CompetitorDatum) => d.marketShare;

export function toExportRows(): ExportRow[] {
  return competitorData.map((d) => ({
    'Company': d.name,
    'Price (1-10)': d.price,
    'Quality (1-10)': d.quality,
    'Market Share (%)': d.marketShare,
    'Own Company': d.isOwn ? 'Yes' : 'No',
  }));
}

export function fromExportRows(rows: ExportRow[]): CompetitorDatum[] {
  if (!rows.length) return [];
  const nameCol = findStringColumn(rows, ['company', 'name', 'competitor', 'brand']);
  const priceCol = findNumericColumn(rows, ['price', 'cost', 'pricing']);
  const qualityCol = findNumericColumn(rows, ['quality', 'score', 'rating']);
  const shareCol = findNumericColumn(rows, ['share', 'market', 'percentage', '%']);
  const ownCol = findColumn(rows, ['own', 'ours', 'is own', 'own company']);
  return rows.map(row => ({
    name: nameCol ? String(row[nameCol] ?? '') : '',
    price: priceCol ? Number(row[priceCol]) || 0 : 0,
    quality: qualityCol ? Number(row[qualityCol]) || 0 : 0,
    marketShare: shareCol ? Number(row[shareCol]) || 0 : 0,
    isOwn: ownCol ? String(row[ownCol]).toLowerCase() === 'yes' || String(row[ownCol]).toLowerCase() === 'true' : false,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : competitorData;
  const prices = data.map(getPrice);
  const qualities = data.map(getQuality);
  const shares = data.map(getShare);
  return {
    competitorData: data,
    quadrantLabels,
    priceDomain: [0, Math.max(...prices) + 1] as [number, number],
    qualityDomain: [0, Math.max(...qualities) + 1] as [number, number],
    shareDomain: [Math.min(...shares), Math.max(...shares)] as [number, number],
  };
}
