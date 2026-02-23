import type { ChartSchema } from '../playground.types';

/* Auto-discover all *.schema.ts files in this directory — zero manual imports needed.
   Each schema file must export a named constant with a `chartType` field. */
const _glob = (import.meta as any).glob as ((...args: any[]) => Record<string, any>) | undefined;
const schemaModules = (typeof _glob === 'function'
  ? _glob('./*.schema.ts', { eager: true })
  : {}) as Record<string, Record<string, unknown>>;

const schemaRegistry: Record<string, ChartSchema> = {};

for (const mod of Object.values(schemaModules)) {
  const schema = Object.values(mod).find(
    (v): v is ChartSchema =>
      v != null && typeof v === 'object' && 'chartType' in (v as Record<string, unknown>),
  );
  if (schema) schemaRegistry[schema.chartType] = schema;
}

/** Generic fallback schema for charts without a dedicated schema */
function makeGenericSchema(chartType: string): ChartSchema {
  return {
    chartType,
    styleControls: [
      { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
      { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
      { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
      { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    ],
    motionControls: [
      { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 5, step: 0.1 },
      { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
    ],
    buildVariants: (params) => params,
  };
}

export function getSchema(chartType: string): ChartSchema {
  return schemaRegistry[chartType] ?? makeGenericSchema(chartType);
}
