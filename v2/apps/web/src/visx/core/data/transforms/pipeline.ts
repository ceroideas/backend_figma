/**
 * Pipeline execution — applies a sequence of transform steps.
 */

import type { ExportRow } from '../../types/chart';
import type { TransformStep, TransformPipeline } from './types';
import { groupBy, pivot, topN } from './aggregation';
import { unpivot, sortRows, filterRows } from './reshaping';
import { addCalculatedColumns, addWindowColumns, binColumn } from './enrichment';
import { fillGaps } from './timeseries';

export function applyTransform(rows: ExportRow[], step: TransformStep): ExportRow[] {
  switch (step.type) {
    case 'groupBy': return groupBy(rows, step.spec);
    case 'pivot': return pivot(rows, step.spec);
    case 'unpivot': return unpivot(rows, step.spec);
    case 'sort': return sortRows(rows, step.spec);
    case 'filter': return filterRows(rows, step.spec);
    case 'calculate': return addCalculatedColumns(rows, step.spec);
    case 'window': return addWindowColumns(rows, step.spec);
    case 'topN': return topN(rows, step.spec);
    case 'bin': return binColumn(rows, step.spec);
    case 'fillGaps': return fillGaps(rows, step.spec);
  }
}

export function applyPipeline(rows: ExportRow[], pipeline: TransformPipeline): ExportRow[] {
  let result = rows;
  for (const step of pipeline.steps) {
    result = applyTransform(result, step);
  }
  return result;
}
