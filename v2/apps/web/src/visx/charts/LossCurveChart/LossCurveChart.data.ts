import type { ExportRow } from '@core/types';
import { findNumericColumn, findStringColumn } from '@core/data';
import { padDomainFromZero } from '@core/utils/domainPad';

export interface LossCurveDatum {
  epoch: number;
  loss: number;
  series: string;
}

export type LossSeriesKey = 'train' | 'validation';

export const getEpoch = (d: LossCurveDatum) => d.epoch;
export const getLoss = (d: LossCurveDatum) => d.loss;
export const getSeries = (d: LossCurveDatum) => d.series;

export const seriesKeys: LossSeriesKey[] = ['train', 'validation'];

// Generate 50 epochs of train/validation loss with realistic noise
function generateLossData(): LossCurveDatum[] {
  const data: LossCurveDatum[] = [];
  for (let epoch = 1; epoch <= 50; epoch++) {
    const t = epoch / 50;
    // Training loss: exponential decay from ~2.5 to ~0.15
    const trainBase = 2.5 * Math.exp(-4 * t) + 0.15;
    const trainNoise = (Math.sin(epoch * 2.3) * 0.02 + Math.cos(epoch * 1.7) * 0.015) * (1 - t * 0.5);
    data.push({ epoch, loss: Math.round((trainBase + trainNoise) * 1000) / 1000, series: 'train' });

    // Validation loss: decays to ~0.35 by epoch 30, then creeps up (overfitting)
    const valBase = 2.8 * Math.exp(-3.5 * t) + 0.32;
    const overfit = epoch > 25 ? (epoch - 25) * 0.004 : 0;
    const valNoise = (Math.sin(epoch * 3.1) * 0.03 + Math.cos(epoch * 0.9) * 0.02) * (1 - t * 0.3);
    data.push({ epoch, loss: Math.round((valBase + overfit + valNoise) * 1000) / 1000, series: 'validation' });
  }
  return data;
}

const staticData = generateLossData();

export function toExportRows(): ExportRow[] {
  return staticData.map((d) => ({
    Epoch: d.epoch,
    Loss: d.loss,
    Series: d.series,
  }));
}

export function fromExportRows(rows: ExportRow[]): LossCurveDatum[] {
  if (!rows.length) return [];
  const epochKey = findNumericColumn(rows, ['epoch', 'step', 'iteration']);
  const lossKey = findNumericColumn(rows, ['loss', 'error', 'cost', 'metric']);
  const seriesKey = findStringColumn(rows, ['series', 'split', 'set', 'type']);
  if (!epochKey || !lossKey || !seriesKey) return [];
  return rows.map((row) => ({
    epoch: Number(row[epochKey] ?? 0) || 0,
    loss: Number(row[lossKey] ?? 0) || 0,
    series: String(row[seriesKey] ?? ''),
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : staticData;
  const keys = [...new Set(data.map(getSeries))] as LossSeriesKey[];
  const grouped: Record<string, LossCurveDatum[]> = {};
  for (const k of keys) grouped[k] = data.filter((d) => d.series === k);
  const maxEpoch = Math.max(...data.map(getEpoch));
  const maxLoss = Math.max(...data.map(getLoss));
  return {
    data,
    seriesKeys: keys,
    seriesData: grouped,
    maxEpoch,
    yDomain: padDomainFromZero(maxLoss, 0.05),
  };
}
