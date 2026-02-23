import type { DataShapeSchema } from '../types';

/* ── 1. Categorical ──────────────────────────────────────────── */

const categorical: DataShapeSchema = {
  id: 'categorical',
  label: 'Categorical',
  description: 'Label-value pairs (e.g. departments, products)',
  fields: [
    { name: 'label', label: 'Category', type: 'string', role: 'label', aliases: ['name', 'category', 'department', 'item', 'group', 'title', 'label'], isLegendEntry: true, axisBinding: 'x' },
    { name: 'value', label: 'Value', type: 'number', role: 'value', aliases: ['value', 'amount', 'count', 'total', 'score', 'size', 'revenue', 'sales', 'quantity', 'sum', 'metric', 'y'], axisBinding: 'y' },
  ],
  minRows: 2,
};

/* ── 2. Timeseries ───────────────────────────────────────────── */

const timeseries: DataShapeSchema = {
  id: 'timeseries',
  label: 'Time Series',
  description: 'Values indexed by date/time',
  fields: [
    { name: 'date', label: 'Date', type: 'date', role: 'date', aliases: ['date', 'time', 'period', 'day', 'month', 'year', 'timestamp', 'week'], axisBinding: 'x' },
    { name: 'value', label: 'Value', type: 'number', role: 'value', aliases: ['value', 'amount', 'count', 'total', 'price', 'close'], axisBinding: 'y' },
  ],
  allowDynamicColumns: true,
  minRows: 3,
};

/* ── 3. OHLCV ────────────────────────────────────────────────── */

const ohlcv: DataShapeSchema = {
  id: 'ohlcv',
  label: 'OHLCV',
  description: 'Financial candlestick data (open, high, low, close, volume)',
  fields: [
    { name: 'date', label: 'Date', type: 'date', role: 'date', aliases: ['date', 'time', 'period', 'day', 'timestamp'], axisBinding: 'x' },
    { name: 'open', label: 'Open', type: 'number', role: 'open', aliases: ['open', 'opening'] },
    { name: 'high', label: 'High', type: 'number', role: 'high', aliases: ['high', 'max'] },
    { name: 'low', label: 'Low', type: 'number', role: 'low', aliases: ['low', 'min'] },
    { name: 'close', label: 'Close', type: 'number', role: 'close', aliases: ['close', 'closing', 'price'], axisBinding: 'y' },
    { name: 'volume', label: 'Volume', type: 'number', role: 'volume', required: false, defaultValue: 0, aliases: ['volume', 'vol', 'qty'] },
  ],
  minRows: 5,
};

/* ── 4. Multi-Series ─────────────────────────────────────────── */

const multiSeries: DataShapeSchema = {
  id: 'multi-series',
  label: 'Multi-Series',
  description: 'Category column plus N numeric value columns (stacked, grouped, stream, radar)',
  fields: [
    { name: 'category', label: 'Category', type: 'string', role: 'label', aliases: ['category', 'name', 'label', 'group', 'month', 'year', 'period'], axisBinding: 'x' },
  ],
  allowDynamicColumns: true,
  minRows: 2,
};

/* ── 5. Scatter ──────────────────────────────────────────────── */

const scatter: DataShapeSchema = {
  id: 'scatter',
  label: 'Scatter / Bubble',
  description: 'X-Y coordinate pairs with optional size and group',
  fields: [
    { name: 'x', label: 'X Value', type: 'number', role: 'x', aliases: ['x', 'width', 'weight'], axisBinding: 'x' },
    { name: 'y', label: 'Y Value', type: 'number', role: 'y', aliases: ['y', 'height', 'score'], axisBinding: 'y' },
    { name: 'size', label: 'Size', type: 'number', role: 'size', required: false, defaultValue: 5, aliases: ['size', 'radius', 'r', 'magnitude'] },
    { name: 'group', label: 'Group', type: 'string', role: 'group', required: false, aliases: ['group', 'category', 'class', 'type', 'cluster'], isLegendEntry: true },
    { name: 'label', label: 'Label', type: 'string', role: 'label', required: false, aliases: ['label', 'name', 'id', 'title'] },
  ],
  minRows: 3,
};

/* ── 6. Paired ───────────────────────────────────────────────── */

const paired: DataShapeSchema = {
  id: 'paired',
  label: 'Paired Comparison',
  description: 'Before/after or start/end value pairs (dumbbell, slope, diverging)',
  fields: [
    { name: 'label', label: 'Category', type: 'string', role: 'label', aliases: ['label', 'name', 'category', 'item'], isLegendEntry: true, axisBinding: 'y' },
    { name: 'before', label: 'Before / Start', type: 'number', role: 'start', aliases: ['before', 'start', 'from', 'baseline', 'min', 'left'] },
    { name: 'after', label: 'After / End', type: 'number', role: 'end', aliases: ['after', 'end', 'to', 'current', 'max', 'right'] },
  ],
  minRows: 2,
};

/* ── 7. Multi-Measure ────────────────────────────────────────── */

const multiMeasure: DataShapeSchema = {
  id: 'multi-measure',
  label: 'Multi-Measure',
  description: 'KPI with actual, target, and optional ranges (bullet, gauge, harvey ball)',
  fields: [
    { name: 'label', label: 'KPI Name', type: 'string', role: 'label', aliases: ['label', 'name', 'kpi', 'metric', 'measure'], isLegendEntry: true },
    { name: 'actual', label: 'Actual', type: 'number', role: 'actual', aliases: ['actual', 'value', 'current', 'result'] },
    { name: 'target', label: 'Target', type: 'number', role: 'target_val', aliases: ['target', 'goal', 'benchmark', 'plan'] },
    { name: 'progress', label: 'Progress', type: 'number', role: 'progress', required: false, aliases: ['progress', 'pct', 'percent', 'completion'] },
  ],
  minRows: 1,
};

/* ── 8. Multi-Dimensional ────────────────────────────────────── */

const multiDim: DataShapeSchema = {
  id: 'multi-dim',
  label: 'Multi-Dimensional',
  description: 'Entity with N numeric dimensions (parallel coordinates, scatter matrix)',
  fields: [
    { name: 'name', label: 'Entity', type: 'string', role: 'label', aliases: ['name', 'label', 'id', 'entity', 'item'], isLegendEntry: true },
  ],
  allowDynamicColumns: true,
  minRows: 3,
};

/* ── 9. Hierarchical ─────────────────────────────────────────── */

const hierarchical: DataShapeSchema = {
  id: 'hierarchical',
  label: 'Hierarchical',
  description: 'Parent-child tree data (treemap, sunburst, pack, icicle)',
  fields: [
    { name: 'name', label: 'Name', type: 'string', role: 'label', aliases: ['name', 'label', 'title', 'node', 'id'] },
    { name: 'parent', label: 'Parent', type: 'string', role: 'parent', required: false, aliases: ['parent', 'parentId', 'parent_id', 'parentName'] },
    { name: 'value', label: 'Value', type: 'number', role: 'value', aliases: ['value', 'size', 'weight', 'amount', 'count'] },
  ],
  minRows: 2,
};

/* ── 10. Flow ────────────────────────────────────────────────── */

const flow: DataShapeSchema = {
  id: 'flow',
  label: 'Flow / Network',
  description: 'Source-target edge pairs with weight (sankey, chord, alluvial, arc)',
  fields: [
    { name: 'source', label: 'Source', type: 'string', role: 'source', aliases: ['source', 'from', 'origin', 'sender', 'from segment'] },
    { name: 'target', label: 'Target', type: 'string', role: 'target', aliases: ['target', 'to', 'destination', 'receiver', 'to segment'] },
    { name: 'value', label: 'Weight', type: 'number', role: 'value', aliases: ['value', 'weight', 'amount', 'flow', 'count', 'hours', 'users'] },
  ],
  postProcessor: 'chord',
  minRows: 3,
};

/* ── 11. Matrix ──────────────────────────────────────────────── */

const matrix: DataShapeSchema = {
  id: 'matrix',
  label: 'Matrix / Grid',
  description: 'Row-column-value triples (heatmap, correlation, confusion)',
  fields: [
    { name: 'row', label: 'Row', type: 'string', role: 'label', aliases: ['row', 'y', 'yLabel', 'category', 'group'], axisBinding: 'y' },
    { name: 'col', label: 'Column', type: 'string', role: 'label', aliases: ['col', 'column', 'x', 'xLabel', 'feature'], axisBinding: 'x' },
    { name: 'value', label: 'Value', type: 'number', role: 'value', aliases: ['value', 'weight', 'count', 'score', 'correlation'] },
  ],
  minRows: 4,
};

/* ── 12. Temporal Range ──────────────────────────────────────── */

const temporalRange: DataShapeSchema = {
  id: 'temporal-range',
  label: 'Temporal Range',
  description: 'Tasks/events with start and end dates (gantt, span, milestone)',
  fields: [
    { name: 'task', label: 'Task', type: 'string', role: 'label', aliases: ['task', 'name', 'label', 'event', 'activity', 'milestone'], axisBinding: 'y' },
    { name: 'start', label: 'Start', type: 'date', role: 'start', aliases: ['start', 'begin', 'from', 'startDate', 'start_date'] },
    { name: 'end', label: 'End', type: 'date', role: 'end', aliases: ['end', 'finish', 'to', 'endDate', 'end_date', 'due'] },
    { name: 'progress', label: 'Progress', type: 'number', role: 'progress', required: false, defaultValue: 0, aliases: ['progress', 'pct', 'percent', 'completion', 'done'] },
    { name: 'group', label: 'Group', type: 'string', role: 'group', required: false, aliases: ['group', 'category', 'phase', 'team'], isLegendEntry: true },
  ],
  minRows: 2,
};

/* ── 13. Statistical ─────────────────────────────────────────── */

const statistical: DataShapeSchema = {
  id: 'statistical',
  label: 'Statistical',
  description: 'Many observations per group (boxplot, violin, histogram, strip)',
  fields: [
    { name: 'group', label: 'Group', type: 'string', role: 'group', aliases: ['group', 'category', 'class', 'type', 'bin'], isLegendEntry: true, axisBinding: 'x' },
    { name: 'value', label: 'Value', type: 'number', role: 'value', aliases: ['value', 'observation', 'measurement', 'score', 'data'], axisBinding: 'y' },
  ],
  minRows: 5,
};

/* ── 14. Geographic ──────────────────────────────────────────── */

const geographic: DataShapeSchema = {
  id: 'geographic',
  label: 'Geographic',
  description: 'Locations with coordinates and values (cartogram, proportional symbol)',
  fields: [
    { name: 'name', label: 'Location', type: 'string', role: 'label', aliases: ['name', 'label', 'city', 'country', 'region', 'location', 'place'] },
    { name: 'lat', label: 'Latitude', type: 'number', role: 'lat', aliases: ['lat', 'latitude', 'y'] },
    { name: 'lon', label: 'Longitude', type: 'number', role: 'lon', aliases: ['lon', 'lng', 'longitude', 'x'] },
    { name: 'value', label: 'Value', type: 'number', role: 'value', aliases: ['value', 'size', 'population', 'count', 'amount'] },
  ],
  minRows: 1,
};

/* ── 15. Framework ───────────────────────────────────────────── */

const framework: DataShapeSchema = {
  id: 'framework',
  label: 'Framework / Matrix',
  description: 'Strategic frameworks with passthrough data (BCG, SWOT, Ansoff, perceptual map)',
  fields: [
    { name: 'label', label: 'Item', type: 'string', role: 'label', aliases: ['label', 'name', 'item', 'entity'] },
    { name: 'x', label: 'X Position', type: 'number', role: 'x', required: false, aliases: ['x', 'position', 'score1'] },
    { name: 'y', label: 'Y Position', type: 'number', role: 'y', required: false, aliases: ['y', 'rating', 'score2'] },
    { name: 'size', label: 'Size', type: 'number', role: 'size', required: false, aliases: ['size', 'value', 'weight', 'revenue'] },
    { name: 'group', label: 'Quadrant', type: 'string', role: 'group', required: false, aliases: ['group', 'quadrant', 'category', 'segment'], isLegendEntry: true },
  ],
  minRows: 1,
};

/* ── Registry ────────────────────────────────────────────────── */

export const schemas: Record<string, DataShapeSchema> = {
  categorical,
  timeseries,
  ohlcv,
  'multi-series': multiSeries,
  scatter,
  paired,
  'multi-measure': multiMeasure,
  'multi-dim': multiDim,
  hierarchical,
  flow,
  matrix,
  'temporal-range': temporalRange,
  statistical,
  geographic,
  framework,
};

export const DATA_SCHEMAS: DataShapeSchema[] = Object.values(schemas);

export function getSchema(id: string): DataShapeSchema | undefined {
  return schemas[id];
}
