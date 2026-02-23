import React from 'react';
import { useTheme } from '@core/theme';

type Row = Record<string, string | number>;

/* ── Step label helpers ──────────────────────────────────────────── */

export interface StepInput {
  type: string;
  spec: unknown;
}

export function stepLabel(step: StepInput): string {
  const s = step.spec as Record<string, unknown>;
  switch (step.type) {
    case 'groupBy': {
      const keys = (s.keys as string[]) ?? [];
      const aggs = s.aggregations as Record<string, string> | undefined;
      const aggStr = aggs ? Object.entries(aggs).map(([k, fn]) => `${fn}(${k})`).join(', ') : '';
      return `Group by ${keys.join(', ')}${aggStr ? ' → ' + aggStr : ''}`;
    }
    case 'pivot':
      return `Pivot ${s.rowKey as string} × ${s.colKey as string}`;
    case 'unpivot':
      return `Unpivot → ${(s.nameColumn as string) || 'series'}`;
    case 'sort': {
      const specs = s as unknown as Array<{ key: string; direction: string }>;
      if (Array.isArray(specs)) return `Sort ${specs.map(x => `${x.key} ${x.direction === 'desc' ? '↓' : '↑'}`).join(', ')}`;
      return 'Sort';
    }
    case 'filter': {
      const specs = s as unknown as Array<{ key: string; op: string }>;
      if (Array.isArray(specs)) return `Filter ${specs.map(x => `${x.key} ${x.op}`).join(', ')}`;
      return 'Filter';
    }
    case 'window': {
      const specs = s as unknown as Array<{ fn: string; outputKey: string }>;
      if (Array.isArray(specs)) return specs.map(x => `${x.fn} → ${x.outputKey}`).join(', ');
      return 'Window';
    }
    case 'topN':
      return `Top ${s.n as number} by ${s.key as string}`;
    case 'bin':
      return `Bin ${s.key as string} → ${s.bins as number} bins`;
    case 'fillGaps':
      return `Fill gaps (${s.method as string})`;
    default:
      return step.type;
  }
}

/* ── Profile view ────────────────────────────────────────────────── */

interface ColumnInfo {
  name: string;
  type: string;
  nullCount?: number;
  cardinality?: number;
  min?: number;
  max?: number;
  mean?: number;
  median?: number;
  dateRange?: string;
  granularity?: string;
  topValues?: string[];
}

interface ProfileOutput {
  rowCount: number;
  columnCount: number;
  columns: ColumnInfo[];
}

function formatColumnSummary(col: ColumnInfo): string {
  if (col.type === 'number') {
    const parts: string[] = [];
    if (col.min != null && col.max != null) parts.push(`${col.min} → ${col.max}`);
    if (col.mean != null) parts.push(`μ: ${col.mean}`);
    return parts.join('  ');
  }
  if (col.type === 'date') {
    const parts: string[] = [];
    if (col.dateRange) parts.push(col.dateRange);
    if (col.granularity) parts.push(col.granularity);
    return parts.join('  ');
  }
  if (col.type === 'string' || col.type === 'boolean') {
    const parts: string[] = [];
    if (col.cardinality != null) parts.push(`${col.cardinality} unique`);
    if (col.topValues && col.topValues.length > 0) parts.push(col.topValues.join(', '));
    return parts.join('  ');
  }
  return '';
}

const TYPE_COLORS: Record<string, string> = {
  number: '#01a2d9',
  date: '#3a9a6e',
  string: '#d4a340',
  boolean: '#7e6bae',
};

export function ProfileView({ output, tokens }: { output: ProfileOutput; tokens: any }) {
  const cols = output.columns;

  return (
    <div style={{
      marginTop: 8,
      background: tokens.colors.surface,
      border: `1px solid ${tokens.colors.borderLight}`,
      boxShadow: tokens.shadows.card,
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '8px 14px', borderBottom: `1px solid ${tokens.colors.borderLight}`,
        background: tokens.colors.surfaceAlt,
      }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: tokens.colors.textPrimary, fontFamily: tokens.fonts.ui, letterSpacing: '-0.01em' }}>
          Data Profile
        </span>
        <span style={{ fontSize: 11, color: tokens.colors.textMuted, fontFamily: tokens.fonts.ui }}>
          {output.rowCount} rows &times; {output.columnCount} columns
        </span>
      </div>

      {/* Column table */}
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, fontFamily: tokens.fonts.ui }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
            <th style={{ padding: '6px 14px', textAlign: 'left', fontWeight: 600, color: tokens.colors.textSecondary, fontSize: 10, textTransform: 'uppercase' as const, letterSpacing: '0.04em' }}>Column</th>
            <th style={{ padding: '6px 8px', textAlign: 'left', fontWeight: 600, color: tokens.colors.textSecondary, fontSize: 10, textTransform: 'uppercase' as const, letterSpacing: '0.04em' }}>Type</th>
            <th style={{ padding: '6px 14px', textAlign: 'left', fontWeight: 600, color: tokens.colors.textSecondary, fontSize: 10, textTransform: 'uppercase' as const, letterSpacing: '0.04em' }}>Summary</th>
          </tr>
        </thead>
        <tbody>
          {cols.map((col) => (
            <tr key={col.name} style={{ borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
              <td style={{ padding: '5px 14px', fontWeight: 500, color: tokens.colors.textPrimary }}>{col.name}</td>
              <td style={{ padding: '5px 8px' }}>
                <span style={{
                  display: 'inline-block', padding: '1px 6px',
                  fontSize: 10, fontWeight: 600, letterSpacing: '0.02em',
                  color: TYPE_COLORS[col.type] || tokens.colors.textMuted,
                  background: `${TYPE_COLORS[col.type] || tokens.colors.textMuted}15`,
                  borderRadius: 3,
                }}>
                  {col.type}
                </span>
              </td>
              <td style={{ padding: '5px 14px', color: tokens.colors.textSecondary }}>{formatColumnSummary(col)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Null warning */}
      {cols.some(c => (c.nullCount ?? 0) > 0) && (
        <div style={{ padding: '6px 14px', fontSize: 11, color: tokens.colors.textMuted, borderTop: `1px solid ${tokens.colors.borderLight}` }}>
          {cols.filter(c => (c.nullCount ?? 0) > 0).map(c => `${c.name}: ${c.nullCount} nulls`).join(' · ')}
        </div>
      )}
    </div>
  );
}

/* ── Transform view ──────────────────────────────────────────────── */

interface TransformInput {
  steps: StepInput[];
  description: string;
  rows: Row[];
}

interface TransformOutput {
  description: string;
  inputRowCount: number;
  outputRowCount: number;
  columns: string[];
  rows: Row[];
  truncated: boolean;
}

export function TransformView({
  input,
  output,
  tokens,
}: {
  input: TransformInput;
  output?: TransformOutput;
  tokens: any;
}) {
  const steps = input.steps ?? [];
  const preview = output?.rows?.slice(0, 6) ?? [];
  const previewCols = output?.columns ?? (preview.length > 0 ? Object.keys(preview[0]) : []);

  return (
    <div style={{
      marginTop: 8,
      background: tokens.colors.surface,
      border: `1px solid ${tokens.colors.borderLight}`,
      boxShadow: tokens.shadows.card,
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '8px 14px', borderBottom: `1px solid ${tokens.colors.borderLight}`,
        background: tokens.colors.surfaceAlt,
      }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: tokens.colors.textPrimary, fontFamily: tokens.fonts.ui, letterSpacing: '-0.01em' }}>
          Data Transform
        </span>
        {output && (
          <span style={{ fontSize: 11, color: tokens.colors.textMuted, fontFamily: tokens.fonts.ui }}>
            {output.inputRowCount} → {output.outputRowCount} rows
            {output.truncated ? ' (truncated)' : ''}
          </span>
        )}
      </div>

      {/* Pipeline steps */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 4, padding: '8px 14px',
        borderBottom: `1px solid ${tokens.colors.borderLight}`,
      }}>
        {steps.map((step, i) => (
          <React.Fragment key={i}>
            {i > 0 && (
              <span style={{ color: tokens.colors.textMuted, fontSize: 11, lineHeight: '22px' }}>→</span>
            )}
            <span style={{
              display: 'inline-block', padding: '2px 8px',
              fontSize: 11, fontWeight: 500, fontFamily: tokens.fonts.ui,
              color: tokens.colors.series.blue,
              background: `${tokens.colors.series.blue}12`,
              border: `1px solid ${tokens.colors.series.blue}30`,
              borderRadius: 3,
              whiteSpace: 'nowrap' as const,
            }}>
              {stepLabel(step)}
            </span>
          </React.Fragment>
        ))}
      </div>

      {/* Description */}
      {(output?.description || input.description) && (
        <div style={{ padding: '6px 14px', fontSize: 11, color: tokens.colors.textMuted, fontFamily: tokens.fonts.ui, lineHeight: 1.4 }}>
          {output?.description || input.description}
        </div>
      )}

      {/* Data preview table */}
      {preview.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11, fontFamily: tokens.fonts.ui }}>
            <thead>
              <tr style={{ borderTop: `1px solid ${tokens.colors.borderLight}`, borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
                {previewCols.map(col => (
                  <th key={col} style={{
                    padding: '5px 10px', textAlign: 'left', fontWeight: 600,
                    color: tokens.colors.textSecondary, fontSize: 10,
                    textTransform: 'uppercase' as const, letterSpacing: '0.04em',
                    whiteSpace: 'nowrap' as const,
                  }}>
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {preview.map((row, ri) => (
                <tr key={ri} style={{ borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
                  {previewCols.map(col => (
                    <td key={col} style={{
                      padding: '4px 10px', color: tokens.colors.textPrimary,
                      whiteSpace: 'nowrap' as const, maxWidth: 160,
                      overflow: 'hidden', textOverflow: 'ellipsis',
                    }}>
                      {typeof row[col] === 'number' ? (Number.isInteger(row[col]) ? row[col] : (row[col] as number).toFixed(2)) : String(row[col] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Loading state */}
      {!output && (
        <div style={{
          padding: '16px 14px', textAlign: 'center',
          fontSize: 12, color: tokens.colors.textMuted,
        }}>
          Transforming {input.rows?.length ?? '?'} rows...
        </div>
      )}
    </div>
  );
}
