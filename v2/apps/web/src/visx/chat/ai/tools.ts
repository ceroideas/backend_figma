import { z } from 'zod';
import { tool } from 'ai';
import { getAllCharts, getChartById } from '@core/registry';
import { profileColumns, applyPipeline } from '@core/data';
import type { TransformStep } from '@core/data';
import { zodToFormat } from './zodToFormat';

const dataRow = z.record(z.string(), z.union([z.string(), z.number()]));
const MAX_INPUT_ROWS = 10_000;

// ── Chart tools ──────────────────────────────────────────────────

export const lookupChart = tool({
  description: 'Search the chart registry by keyword to find the best chart ID and its expected data format. ALWAYS call this before render_chart to get the correct chart ID and data format. Examples: "swot", "bar", "funnel", "gantt", "sankey", "pie", "treemap".',
  inputSchema: z.object({
    query: z.string().describe('Search keyword (e.g. "swot", "bar comparison", "flow diagram", "timeline")'),
  }),
  execute: async ({ query }) => {
    const charts = getAllCharts();
    const q = query.toLowerCase();

    // Score each chart by keyword match against id, title, subtitle, category, tags, comparison
    const scored = charts.map(({ meta }) => {
      let score = 0;
      const fields = [
        meta.id,
        meta.title,
        meta.subtitle,
        meta.category,
        ...(meta.tags || []),
        ...(meta.comparison || []),
        meta.tamboDescription || '',
      ].map(s => s.toLowerCase());

      for (const field of fields) {
        if (field === q) score += 10;
        else if (field.includes(q)) score += 5;
        else if (q.split(/\s+/).some(w => field.includes(w))) score += 2;
      }

      return { meta, score };
    });

    // Return top 5 matches
    const top = scored
      .filter(s => s.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    if (top.length === 0) {
      return {
        found: false,
        message: `No chart found for "${query}". Try broader keywords like "bar", "pie", "line", "scatter", "flow", "matrix", "hierarchy".`,
      };
    }

    const results = top.map(({ meta }) => {
      // Use resolver schema when available — tells the LLM only the minimal input columns
      const resolver = meta.resolver;
      if (resolver) {
        return {
          chartId: meta.id,
          title: meta.title,
          description: meta.tamboDescription || meta.subtitle,
          category: meta.category,
          dataFormat: zodToFormat(resolver.inputSchema),
          sampleRows: resolver.exampleRows,
          inference: resolver.inference,
        };
      }

      // Fallback: scan getData() output for charts without resolvers
      let dataFormat = '{ label: string, value: number }';
      let sampleRows: Record<string, unknown>[] = [];
      try {
        const rows = meta.getData();
        if (rows.length > 0) {
          // Collect all unique keys across every row
          const keyTypes = new Map<string, string>();
          for (const row of rows) {
            for (const [k, v] of Object.entries(row)) {
              if (!keyTypes.has(k) && v != null && v !== '') {
                keyTypes.set(k, typeof v);
              }
            }
          }
          dataFormat = '{ ' + [...keyTypes.entries()].map(([k, t]) => `${k}: ${t}`).join(', ') + ' }';

          // Pick up to 3 diverse sample rows (first, middle, last) so the LLM
          // can see different row shapes (e.g. history vs forecast rows)
          const indices = [0];
          if (rows.length > 2) indices.push(Math.floor(rows.length / 2));
          if (rows.length > 1) indices.push(rows.length - 1);
          sampleRows = indices.map(i => rows[i]);
        }
      } catch { /* skip */ }

      return {
        chartId: meta.id,
        title: meta.title,
        description: meta.tamboDescription || meta.subtitle,
        category: meta.category,
        dataFormat,
        sampleRows,
      };
    });

    return { found: true, results };
  },
});

export const renderChart = tool({
  description: 'Render a chart visualization. Use the exact chartId returned by lookup_chart. The data array must match the data format from lookup_chart.',
  inputSchema: z.object({
    chartId: z.string().describe('Chart type ID from lookup_chart results'),
    title: z.string().describe('Display title for the chart'),
    data: z.array(dataRow).describe('Array of data objects matching the chart data format'),
    reasoning: z.string().describe('Brief explanation of why this chart was chosen'),
    alternatives: z.array(z.string()).optional().describe('Alternative chart IDs the user could try'),
  }),
  execute: async (args) => {
    const chart = getChartById(args.chartId);
    if (!chart) {
      return { rendered: false, error: `Unknown chart ID: "${args.chartId}". Use lookup_chart first to find valid chart IDs.` };
    }
    const truncated = args.data.length > MAX_INPUT_ROWS;
    const data = truncated ? args.data.slice(0, MAX_INPUT_ROWS) : args.data;
    return { rendered: true, chartId: args.chartId, title: args.title, dataCount: data.length, truncated };
  },
});

export const renderDbForm = tool({
  description: 'Render a database-backed form for the user to review and submit. Use after querying current values. The user reviews the pre-populated fields, optionally edits them, and clicks Save to write to the database.',
  inputSchema: z.object({
    formId: z.string().describe('Unique identifier for this form instance'),
    title: z.string().describe('Form title (e.g. "Update Telefonica Strategy")'),
    subtitle: z.string().optional().describe('Optional subtitle'),
    table: z.string().describe('Target database table name'),
    operation: z.enum(['update', 'insert']).describe('SQL operation'),
    where: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional()
      .describe('WHERE clause key-value pairs for updates (must include primary key)'),
    fields: z.array(z.object({
      name: z.string().describe('Column name in the database'),
      label: z.string().describe('Human-readable label'),
      type: z.enum(['text', 'textarea', 'number', 'checkbox', 'date', 'datetime', 'select', 'multiselect', 'json', 'country', 'phone', 'email', 'url'])
        .describe('Field input type'),
      placeholder: z.string().optional(),
      required: z.boolean().optional(),
      defaultValue: z.union([z.string(), z.number(), z.boolean(), z.null()]).optional()
        .describe('Current database value'),
      suggestedValue: z.union([z.string(), z.number(), z.boolean(), z.null()]).optional()
        .describe('LLM-recommended value (highlighted when different from defaultValue)'),
      options: z.array(z.string()).optional().describe('Options for select/multiselect fields'),
      min: z.number().optional().describe('Minimum for number fields'),
      max: z.number().optional().describe('Maximum for number fields'),
      step: z.number().optional().describe('Step for number fields'),
    })),
    reasoning: z.string().describe('Brief explanation of why this form was generated'),
  }),
  execute: async (args) => {
    return { rendered: true, formId: args.formId, table: args.table, operation: args.operation };
  },
});

export const renderDbDelete = tool({
  description: 'Render a delete confirmation card for the user to review before deleting a database record. ALWAYS query the record first to show its details. The user reviews the preview and clicks "Confirm Delete".',
  inputSchema: z.object({
    formId: z.string().describe('Unique identifier for this delete confirmation instance'),
    title: z.string().describe('Confirmation title (e.g. "Delete Vodafone Deal")'),
    subtitle: z.string().optional().describe('Optional subtitle'),
    table: z.string().describe('Target database table name'),
    where: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()]))
      .describe('WHERE clause key-value pairs identifying the row(s) to delete (must include primary key)'),
    previewFields: z.array(z.object({
      name: z.string().describe('Field identifier'),
      label: z.string().describe('Human-readable label'),
      value: z.union([z.string(), z.number(), z.boolean(), z.null()]).describe('Current value to display'),
    })).describe('Read-only fields showing the record details before deletion'),
    recordCount: z.number().optional().describe('Number of rows that will be deleted (default: 1)'),
    reasoning: z.string().describe('Brief explanation of why this deletion was requested'),
  }),
  execute: async (args) => {
    return { rendered: true, formId: args.formId, table: args.table, operation: 'delete' };
  },
});

export const updateComponent = tool({
  description: 'Update the props of an interactive component currently rendered in the UI',
  inputSchema: z.object({
    componentId: z.string().describe('The ID of the component to update'),
    propsUpdate: z.record(z.string(), z.unknown()).describe('Partial props to merge into the component state'),
  }),
  execute: async (args) => {
    return { updated: true, componentId: args.componentId };
  },
});

export const suggestFollowups = tool({
  description: 'Suggest 2-3 follow-up questions or actions the user might want to take next. Always call this after rendering a chart.',
  inputSchema: z.object({
    suggestions: z.array(z.string()).min(1).max(4).describe('Follow-up suggestions'),
  }),
  execute: async (args) => {
    return { suggestions: args.suggestions };
  },
});

// ── Data transform tools ─────────────────────────────────────────

const aggFnSchema = z.enum(['sum', 'count', 'avg', 'min', 'max', 'median', 'first', 'last']);

const transformStepSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('groupBy'),
    spec: z.object({
      keys: z.array(z.string()).describe('Column names to group by'),
      aggregations: z.record(z.string(), aggFnSchema).describe('Column → aggregation function'),
    }),
  }),
  z.object({
    type: z.literal('pivot'),
    spec: z.object({
      rowKey: z.string().describe('Column for row identifiers'),
      colKey: z.string().describe('Column whose values become new column headers'),
      valueKey: z.string().describe('Column with values to fill the cells'),
      aggFn: aggFnSchema.optional().describe('Aggregation when multiple values exist (default: sum)'),
    }),
  }),
  z.object({
    type: z.literal('unpivot'),
    spec: z.object({
      idColumns: z.array(z.string()).describe('Columns to keep as row identifiers'),
      nameColumn: z.string().optional().describe('Name for the new series column (default: "series")'),
      valueColumn: z.string().optional().describe('Name for the new value column (default: "value")'),
    }),
  }),
  z.object({
    type: z.literal('sort'),
    spec: z.array(z.object({
      key: z.string().describe('Column to sort by'),
      direction: z.enum(['asc', 'desc']),
    })),
  }),
  z.object({
    type: z.literal('filter'),
    spec: z.array(z.object({
      key: z.string().describe('Column to filter on'),
      op: z.enum(['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'contains', 'in', 'notNull']),
      value: z.union([
        z.string(), z.number(), z.boolean(),
        z.array(z.union([z.string(), z.number()])),
      ]).optional().describe('Comparison value (not needed for notNull)'),
    })),
  }),
  z.object({
    type: z.literal('window'),
    spec: z.array(z.object({
      key: z.string().describe('Source numeric column'),
      fn: z.enum(['cumsum', 'pctOfTotal', 'movingAvg', 'rank', 'normalize']),
      outputKey: z.string().describe('Name for the computed column'),
      windowSize: z.number().optional().describe('Window size for movingAvg (default: 3)'),
      partitionBy: z.string().optional().describe('Column to partition groups by'),
    })),
  }),
  z.object({
    type: z.literal('topN'),
    spec: z.object({
      key: z.string().describe('Column to rank by'),
      n: z.number().describe('Number of rows to keep'),
      direction: z.enum(['top', 'bottom']),
      groupBy: z.string().optional().describe('Column to apply topN within groups'),
    }),
  }),
  z.object({
    type: z.literal('bin'),
    spec: z.object({
      key: z.string().describe('Numeric column to bin'),
      bins: z.number().describe('Number of bins'),
      outputKey: z.string().describe('Name for the bin label column'),
    }),
  }),
  z.object({
    type: z.literal('fillGaps'),
    spec: z.object({
      dateKey: z.string().describe('Date column name'),
      valueKeys: z.array(z.string()).describe('Numeric columns to fill'),
      method: z.enum(['zero', 'interpolate', 'forward']).describe('Gap fill strategy'),
    }),
  }),
]);

export const profileData = tool({
  description: 'Analyze data columns to understand types, distributions, and statistics. Call this when the user provides raw data you need to understand before transforming or charting.',
  inputSchema: z.object({
    rows: z.array(dataRow).describe('Data rows to analyze'),
  }),
  execute: async ({ rows }) => {
    if (rows.length > MAX_INPUT_ROWS) {
      return { error: `Data exceeds maximum of ${MAX_INPUT_ROWS.toLocaleString()} rows. Please filter or sample your data first.` };
    }
    const profiles = profileColumns(rows as Record<string, string | number>[]);
    return {
      rowCount: rows.length,
      columnCount: profiles.length,
      columns: profiles.map(p => ({
        name: p.key,
        type: p.inferredType,
        nullCount: p.nullCount,
        cardinality: p.cardinality,
        ...(p.inferredType === 'number' ? {
          min: p.min,
          max: p.max,
          mean: p.mean != null ? Math.round(p.mean * 100) / 100 : undefined,
          median: p.median,
        } : {}),
        ...(p.inferredType === 'date' ? {
          dateRange: p.dateMin && p.dateMax
            ? `${p.dateMin.toISOString().slice(0, 10)} to ${p.dateMax.toISOString().slice(0, 10)}`
            : undefined,
          granularity: p.granularity,
        } : {}),
        ...(p.inferredType === 'string' ? {
          topValues: p.topValues?.slice(0, 3).map(v => v.value),
        } : {}),
      })),
    };
  },
});

export const transformData = tool({
  description: 'Transform data using a pipeline of steps: groupBy, pivot, unpivot, sort, filter, window (cumsum, movingAvg, rank, normalize, pctOfTotal), topN, bin, fillGaps. Returns transformed rows — use them in render_chart.',
  inputSchema: z.object({
    rows: z.array(dataRow).describe('Input data rows'),
    steps: z.array(transformStepSchema).describe('Transform steps to apply in order'),
    description: z.string().describe('Brief description of what this transform accomplishes'),
  }),
  execute: async ({ rows, steps, description }) => {
    if (rows.length > MAX_INPUT_ROWS) {
      return { error: `Data exceeds maximum of ${MAX_INPUT_ROWS.toLocaleString()} rows. Please filter or sample your data first.` };
    }
    const result = applyPipeline(
      rows as Record<string, string | number>[],
      { steps: steps as unknown as TransformStep[] },
    );
    const maxRows = 200;
    const truncated = result.length > maxRows;
    return {
      description,
      inputRowCount: rows.length,
      outputRowCount: result.length,
      columns: result.length > 0 ? Object.keys(result[0]) : [],
      rows: truncated ? result.slice(0, maxRows) : result,
      truncated,
    };
  },
});

// ── Workspace tools (VPS persistent agent) ──────────────────────

import { workspaceTools, isWorkspaceEnabled } from './workspaceTools';

// ── Database tools (PostgreSQL explorer) ─────────────────────────

import { databaseTools, isDatabaseEnabled } from './databaseTools';

// ── Tool registry ────────────────────────────────────────────────

export const allTools = {
  lookup_chart: lookupChart,
  render_chart: renderChart,
  render_db_form: renderDbForm,
  render_db_delete: renderDbDelete,
  update_component: updateComponent,
  suggest_followups: suggestFollowups,
  profile_data: profileData,
  transform_data: transformData,
  ...(isWorkspaceEnabled() ? workspaceTools : {}),
  ...(isDatabaseEnabled() ? databaseTools : {}),
};
