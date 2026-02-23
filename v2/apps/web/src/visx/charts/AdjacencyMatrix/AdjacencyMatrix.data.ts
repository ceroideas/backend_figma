import type { ExportRow } from '@core/types';
import { findStringColumn, findNumericColumn, findColumn } from '@core/data';

export interface AdjacencyCell {
  source: string;
  target: string;
  weight: number;
}

/** Datum interface for compliance — extends AdjacencyCell */
export interface AdjacencyMatrixDatum extends AdjacencyCell {}

export const nodeLabels = [
  'API Gateway',
  'Auth Service',
  'User Service',
  'Order Service',
  'Payment Service',
  'Notification',
  'Analytics',
  'Cache Layer',
];

/**
 * 8x8 weighted adjacency matrix for a microservices architecture.
 * Values 0-5 represent request frequency (0 = no connection, 5 = heavy traffic).
 */
const matrix: number[][] = [
  // API   Auth  User  Order Pay   Notif Anlyt Cache
  [  0,    5,    4,    4,    0,    0,    2,    3 ], // API Gateway
  [  0,    0,    3,    0,    0,    0,    1,    4 ], // Auth Service
  [  0,    2,    0,    2,    0,    1,    1,    2 ], // User Service
  [  0,    1,    2,    0,    4,    3,    2,    1 ], // Order Service
  [  0,    1,    0,    2,    0,    2,    1,    0 ], // Payment Service
  [  0,    0,    1,    0,    0,    0,    1,    0 ], // Notification
  [  0,    0,    1,    1,    1,    0,    0,    2 ], // Analytics
  [  0,    0,    0,    0,    0,    0,    0,    0 ], // Cache Layer
];

export const adjacencyData: AdjacencyCell[] = matrix.flatMap(
  (rowValues, rowIndex) =>
    rowValues.map((weight, colIndex) => ({
      source: nodeLabels[rowIndex],
      target: nodeLabels[colIndex],
      weight,
    })),
);

export const maxWeight = Math.max(...adjacencyData.map((d) => d.weight));

export const getSource = (d: AdjacencyCell) => d.source;
export const getTarget = (d: AdjacencyCell) => d.target;
export const getWeight = (d: AdjacencyCell) => d.weight;

export function toExportRows(): ExportRow[] {
  return adjacencyData
    .filter((d) => d.weight > 0)
    .map((d) => ({
      Source: d.source,
      Target: d.target,
      Weight: d.weight,
    }));
}

export function fromExportRows(rows: ExportRow[]): AdjacencyCell[] {
  if (!rows.length) return [];
  const sourceKey = findStringColumn(rows, ['source', 'from']);
  const targetKey = findColumn(rows, ['target', 'to'], v => typeof v === 'string');
  const valueKey = findNumericColumn(rows, ['value', 'weight', 'amount']);
  if (!sourceKey || !targetKey) return [];
  return rows.map(row => ({
    source: String(row[sourceKey] ?? ''),
    target: String(row[targetKey] ?? ''),
    weight: valueKey ? Number(row[valueKey] ?? 0) || 0 : 1,
  }));
}

export function resolveData(extRows?: ExportRow[]) {
  const data = extRows ? fromExportRows(extRows) : adjacencyData;
  return {
    adjacencyData: data,
    maxWeight: Math.max(...data.map((d) => d.weight)),
  };
}
