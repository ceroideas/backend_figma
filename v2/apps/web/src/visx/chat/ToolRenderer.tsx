import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { getChartById } from '@core/registry';
import { DynamicChart } from './DynamicChart';
import { dispatchComponentUpdate } from '@core/hooks';
import { useTheme } from '@core/theme';
import { ChartErrorBoundary } from '@core/components';
import { AnnotationToolbar } from '@core/components/card/AnnotationToolbar';
import { AnnotationEditor } from '@core/components/card/AnnotationEditor';
import { AnnotationProvider } from '@core/components/card/AnnotationContext';
import { generateAnnotationId } from '@core/annotations/annotationUtils';
import type { Annotation, AnnotationType } from '@core/types/annotation';
import { ProfileView, TransformView, stepLabel } from './DataTransformPanel';
import type { StepInput } from './DataTransformPanel';
import { validateChartData } from './validateChartData';

interface TransformContext {
  steps: StepInput[];
  description: string;
  inputRowCount: number;
  outputRowCount: number;
}

function extractTransformContext(
  siblingParts: any[] | undefined,
  partIndex: number | undefined,
): TransformContext | null {
  if (!siblingParts || partIndex == null) return null;
  for (let i = partIndex - 1; i >= 0; i--) {
    const p = siblingParts[i];
    if (!p || !p.type) continue;
    // Stop at another chart to avoid cross-contamination
    if (p.type === 'tool-render_chart') break;
    if (p.type === 'tool-transform_data' && p.state === 'output-available' && p.output) {
      const out = p.output as Record<string, unknown>;
      const inp = (p.input ?? {}) as Record<string, unknown>;
      return {
        steps: (inp.steps as StepInput[]) ?? [],
        description: (out.description as string) ?? (inp.description as string) ?? '',
        inputRowCount: (out.inputRowCount as number) ?? 0,
        outputRowCount: (out.outputRowCount as number) ?? 0,
      };
    }
  }
  return null;
}

interface ToolRendererProps {
  toolName: string;
  toolCallId: string;
  state: 'input-streaming' | 'input-available' | 'output-available' | 'output-error';
  input: Record<string, unknown>;
  output?: unknown;
  width?: number;
  siblingParts?: any[];
  partIndex?: number;
}

export function ToolRenderer({ toolName, toolCallId, state, input: toolInput, output, width = 360, siblingParts, partIndex }: ToolRendererProps) {
  const { tokens } = useTheme();

  // Streaming input — show skeleton
  if (state === 'input-streaming') {
    return <ToolSkeleton toolName={toolName} partialArgs={toolInput} tokens={tokens} />;
  }

  // Normalize tool names (v6 strips the prefix, so 'render_chart' comes as-is)
  switch (toolName) {
    case 'render_chart': {
      const transformContext = extractTransformContext(siblingParts, partIndex);
      return <ChartTool args={toolInput as unknown as RenderChartArgs} width={width} tokens={tokens} transformContext={transformContext} />;
    }
    case 'render_db_form':
      if (!toolInput?.formId) return <ToolSkeleton toolName={toolName} partialArgs={toolInput} tokens={tokens} />;
      return <DbFormTool args={toolInput as unknown as RenderDbFormArgs} tokens={tokens} />;
    case 'render_db_delete':
      if (!toolInput?.table) return <ToolSkeleton toolName={toolName} partialArgs={toolInput} tokens={tokens} />;
      return <DbDeleteTool args={toolInput as unknown as RenderDbDeleteArgs} tokens={tokens} />;
    case 'update_component':
      return <UpdateTool args={toolInput as unknown as UpdateComponentArgs} />;
    case 'profile_data':
      return state === 'output-available' && output
        ? <ProfileView output={output as any} tokens={tokens} />
        : <ToolSkeleton toolName={toolName} partialArgs={toolInput} tokens={tokens} />;
    case 'transform_data':
      return (
        <TransformView
          input={toolInput as any}
          output={state === 'output-available' ? (output as any) : undefined}
          tokens={tokens}
        />
      );
    case 'suggest_followups':
      // Handled by useSuggestions, not rendered inline
      return null;

    // ── Workspace tools ──
    case 'read_file':
    case 'write_file':
    case 'list_files':
    case 'run_code':
      return (
        <WorkspaceTool
          toolName={toolName}
          state={state}
          input={toolInput}
          output={output as Record<string, unknown> | undefined}
          tokens={tokens}
        />
      );

    // ── Database tools ──
    case 'inspect_database':
    case 'preview_table':
    case 'query_database':
      return (
        <DatabaseTool
          toolName={toolName}
          state={state}
          input={toolInput}
          output={output as Record<string, unknown> | undefined}
          tokens={tokens}
        />
      );

    default:
      // MCP or unknown tool — show compact result
      if (state === 'output-available') {
        return (
          <div style={{ fontSize: 12, color: tokens.colors.textMuted, padding: '4px 0' }}>
            <em>Tool: {toolName}</em>
          </div>
        );
      }
      if (state === 'output-error') {
        return (
          <div style={{ fontSize: 12, color: tokens.colors.negative, padding: '4px 0' }}>
            Tool error: {toolName}
          </div>
        );
      }
      return null;
  }
}

// --- Tool-specific renderers ---

interface RenderChartArgs {
  chartId: string;
  title: string;
  data: Array<Record<string, string | number>>;
  reasoning: string;
  alternatives?: string[];
}

function DataBadge({
  type,
  message,
  tokens,
}: {
  type: 'info' | 'warning' | 'error';
  message: string;
  tokens: any;
}) {
  const colors = {
    info: tokens.colors.series?.blue || '#014d64',
    warning: tokens.colors.warning || '#d4a340',
    error: tokens.colors.negative || '#c15a50',
  };
  const color = colors[type];
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '5px 12px', fontSize: 11, lineHeight: 1.3,
      fontFamily: tokens.fonts?.ui || 'Inter, sans-serif',
      color, background: `${color}0c`,
      borderBottom: `1px solid ${color}20`,
    }}>
      <span style={{
        width: 6, height: 6, borderRadius: '50%',
        background: color, flexShrink: 0,
      }} />
      {message}
    </div>
  );
}

function DataReviewPanel({
  data,
  dataSource,
  transformContext,
  tokens,
}: {
  data: Array<Record<string, string | number>>;
  dataSource: 'user' | 'transformed' | 'sample';
  transformContext: TransformContext | null;
  tokens: any;
}) {
  const [open, setOpen] = useState(false);
  if (!data || data.length === 0) return null;

  const cols = data.length > 0 ? Object.keys(data[0]) : [];
  const preview = data.slice(0, 5);
  const remaining = data.length - 5;

  const badgeConfig = {
    user: { label: 'Your data', color: tokens.colors.positive || '#3a9a6e' },
    transformed: { label: 'Transformed', color: tokens.colors.series?.teal || '#01a2d9' },
    sample: { label: 'Sample data', color: tokens.colors.textMuted || '#888888' },
  };
  const badge = badgeConfig[dataSource];

  return (
    <div style={{ borderTop: `1px solid ${tokens.colors.borderLight}` }}>
      {/* Clickable header */}
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: 'flex', alignItems: 'center', gap: 8,
          width: '100%', padding: '8px 16px',
          background: 'none', border: 'none', cursor: 'pointer',
          fontFamily: tokens.fonts?.ui || 'Inter, sans-serif',
          textAlign: 'left',
        }}
      >
        <span style={{
          fontSize: 11, fontWeight: 600, color: tokens.colors.textSecondary,
          letterSpacing: '0.02em',
        }}>
          Data Review
        </span>
        {/* Source badge */}
        <span style={{
          display: 'inline-flex', alignItems: 'center', gap: 4,
          fontSize: 10, fontWeight: 600, color: badge.color,
          background: `${badge.color}12`, padding: '1px 7px',
        }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: badge.color }} />
          {badge.label}
        </span>
        {/* Dimensions */}
        <span style={{ fontSize: 10, color: tokens.colors.textMuted }}>
          {data.length}&times;{cols.length}
        </span>
        {/* Chevron */}
        <span style={{
          marginLeft: 'auto', fontSize: 10, color: tokens.colors.textMuted,
          transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.15s',
        }}>
          &#9660;
        </span>
      </button>

      {/* Collapsible content */}
      {open && (
        <div style={{ padding: '0 16px 10px' }}>
          {/* Transform pipeline */}
          {transformContext && transformContext.steps.length > 0 && (
            <div style={{
              display: 'flex', flexWrap: 'wrap', gap: 4,
              marginBottom: 8, paddingBottom: 8,
              borderBottom: `1px solid ${tokens.colors.borderLight}`,
            }}>
              {transformContext.steps.map((step, i) => (
                <React.Fragment key={i}>
                  {i > 0 && (
                    <span style={{ color: tokens.colors.textMuted, fontSize: 11, lineHeight: '22px' }}>→</span>
                  )}
                  <span style={{
                    display: 'inline-block', padding: '2px 8px',
                    fontSize: 11, fontWeight: 500, fontFamily: tokens.fonts?.ui,
                    color: tokens.colors.series?.blue || '#014d64',
                    background: `${tokens.colors.series?.blue || '#014d64'}12`,
                    border: `1px solid ${tokens.colors.series?.blue || '#014d64'}30`,
                    whiteSpace: 'nowrap' as const,
                  }}>
                    {stepLabel(step)}
                  </span>
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Mini data table */}
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11, fontFamily: tokens.fonts?.ui }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
                  {cols.map(col => (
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
                    {cols.map(col => (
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

          {/* Row overflow footer */}
          {remaining > 0 && (
            <div style={{ fontSize: 10, color: tokens.colors.textMuted, marginTop: 4 }}>
              ...and {remaining} more row{remaining !== 1 ? 's' : ''}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ChartTool({
  args,
  width: fallbackWidth,
  tokens,
  transformContext,
}: {
  args: RenderChartArgs;
  width: number;
  tokens: ReturnType<typeof useTheme>['tokens'];
  transformContext: TransformContext | null;
}) {
  const { chartId, title, data, reasoning, alternatives } = args;
  const containerRef = useRef<HTMLDivElement>(null);
  const chartAreaRef = useRef<HTMLDivElement>(null);
  const [measuredWidth, setMeasuredWidth] = useState(0);

  // ── Annotation state ──
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [editorActive, setEditorActive] = useState(false);
  const [selectedAnnotationId, setSelectedAnnotationId] = useState<string | null>(null);
  const [creatingType, setCreatingType] = useState<AnnotationType | null>(null);
  const [editorPosition, setEditorPosition] = useState({ x: 20, y: 20 });

  const handleAnnotationSelect = useCallback((id: string | null, screenPos?: { x: number; y: number }) => {
    setSelectedAnnotationId(id);
    if (screenPos && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setEditorPosition({
        x: screenPos.x - rect.left,
        y: screenPos.y - rect.top,
      });
    }
  }, []);

  const handleAnnotationCreate = useCallback((annotation: Annotation) => {
    setAnnotations((prev) => [...prev, annotation]);
    setSelectedAnnotationId(annotation.id);
    setCreatingType(null);
  }, []);

  const handleAnnotationUpdate = useCallback((id: string, changes: Partial<Annotation>) => {
    setAnnotations((prev) =>
      prev.map((a) => (a.id === id ? { ...a, ...changes } as Annotation : a)),
    );
  }, []);

  const handleAnnotationDelete = useCallback((id: string) => {
    setAnnotations((prev) => prev.filter((a) => a.id !== id));
    setSelectedAnnotationId(null);
  }, []);

  const handleAnnotationDuplicate = useCallback((id: string) => {
    setAnnotations((prev) => {
      const original = prev.find((a) => a.id === id);
      if (!original) return prev;
      const copy = { ...original, id: generateAnnotationId(original.type), label: (original.label ?? '') + ' (copy)' };
      return [...prev, copy as Annotation];
    });
  }, []);

  const handleClearAll = useCallback(() => {
    setAnnotations([]);
    setSelectedAnnotationId(null);
  }, []);

  const handleDone = useCallback(() => {
    setEditorActive(false);
    setSelectedAnnotationId(null);
    setCreatingType(null);
  }, []);

  const handleSelectType = useCallback((type: AnnotationType) => {
    setCreatingType((prev) => (prev === type ? null : type));
    setSelectedAnnotationId(null);
  }, []);

  const selectedAnnotation = annotations.find((a) => a.id === selectedAnnotationId) ?? null;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (w && w > 0) setMeasuredWidth(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const chartPadding = 32; // 16px each side
  const chartWidth = (measuredWidth > 0 ? measuredWidth : fallbackWidth) - chartPadding;
  const chartHeight = Math.round(chartWidth * 0.62);

  const resolved = getChartById(chartId);
  const subtitle = resolved?.meta.subtitle;

  // Validate externalData
  const validation = useMemo(() => validateChartData(data, chartId), [data, chartId]);
  const useExternalData = validation.valid && validation.errors.length === 0;

  // Determine badge to show
  let badge: React.ReactNode = null;
  if (!resolved) {
    badge = <DataBadge type="info" message={`Chart type "${chartId}" not found — showing generic visualization`} tokens={tokens} />;
  } else if (!validation.valid) {
    badge = <DataBadge type="warning" message="Using sample data — your data could not be mapped to this chart" tokens={tokens} />;
  } else if (validation.warnings.length > 0) {
    badge = <DataBadge type="warning" message={validation.warnings[0]} tokens={tokens} />;
  }

  // Determine data source for the review panel
  const dataSource: 'user' | 'transformed' | 'sample' = transformContext
    ? 'transformed'
    : useExternalData
      ? 'user'
      : 'sample';

  const chart = chartWidth > 40 ? (
    resolved ? (
      <ChartErrorBoundary chartTitle={title}>
          <resolved.Component
            width={chartWidth}
            height={chartHeight}
            animate
            externalData={useExternalData ? data : undefined}
            annotations={[]}
            editorActive={false}
            selectedAnnotationId={null}
            onAnnotationSelect={() => {}}
          />
      </ChartErrorBoundary>
    ) : (
      <ChartErrorBoundary chartTitle={title}>
        <DynamicChart chartType="bar" title={title} data={data as any} width={chartWidth} height={chartHeight} />
      </ChartErrorBoundary>
    )
  ) : null;

  return (
    <div ref={containerRef} style={{
      marginTop: 8,
      background: tokens.colors.surface,
      border: `1px solid ${tokens.colors.borderLight}`,
      boxShadow: tokens.shadows.card,
      overflow: 'visible',
    }}>
      {/* Accent rule */}
      <div style={{ height: 4, background: tokens.colors.accent, width: '100%' }} />

      {/* Title + subtitle + annotate button */}
      <div style={{ padding: '10px 16px 0', display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{
            fontSize: 18, fontWeight: 700, color: tokens.colors.textPrimary,
            fontFamily: tokens.fonts.ui, lineHeight: 1.2, letterSpacing: '-0.015em', margin: 0,
          }}>
            {title}
          </h3>
          {subtitle && (
            <p style={{
              fontSize: 13, color: tokens.colors.textMuted,
              fontFamily: tokens.fonts.ui, margin: '2px 0 0', lineHeight: 1.4,
            }}>
              {subtitle}
            </p>
          )}
        </div>
        {resolved && (
          <button
            onClick={async () => {
              try {
                const svg = chartAreaRef.current?.querySelector('svg');
                if (!svg) return;
                const { captureSvgForAnnotation } = await import('../lib/captureSvgForAnnotation');
                await captureSvgForAnnotation(svg, chartId, {
                  title,
                  subtitle,
                  accentColor: tokens.colors.accent,
                  fontFamily: tokens.fonts.ui,
                  titleColor: tokens.colors.textPrimary,
                  subtitleColor: tokens.colors.textMuted,
                  bgColor: tokens.colors.surface,
                });
                window.location.href = `/annotate/${chartId}`;
              } catch (err) {
                console.error('Annotate capture failed:', err);
              }
            }}
            title="Annotate chart"
            style={{
              flexShrink: 0, width: 28, height: 28,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'none',
              border: `1px solid ${tokens.colors.border}`,
              borderRadius: 2, cursor: 'pointer',
              color: tokens.colors.textMuted,
              transition: 'all 0.15s',
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
              <path d="m15 5 4 4" />
            </svg>
          </button>
        )}
      </div>

      {/* Annotation toolbar removed — annotations via Excalidraw page */}

      {/* Validation badge */}
      {badge}

      {/* Chart */}
      <div ref={chartAreaRef} style={{ padding: '4px 16px 12px', position: 'relative' as const }}>
        {chart}
      </div>

      {/* Data Review Panel */}
      {data && data.length > 0 && (
        <DataReviewPanel
          data={data}
          dataSource={dataSource}
          transformContext={transformContext}
          tokens={tokens}
        />
      )}

      {/* Reasoning + alternatives */}
      <div style={{
        padding: '0 16px 10px', fontSize: 11, color: tokens.colors.textMuted, lineHeight: 1.4,
        borderTop: `1px solid ${tokens.colors.borderLight}`, paddingTop: 8,
      }}>
        {reasoning}
        {alternatives && alternatives.length > 0 && (
          <span style={{ marginLeft: 8 }}>Also try: {alternatives.join(', ')}</span>
        )}
      </div>
    </div>
  );
}

interface DbFormField {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'number' | 'checkbox' | 'date' | 'datetime' | 'select' | 'multiselect' | 'json' | 'country' | 'phone' | 'email' | 'url';
  placeholder?: string;
  required?: boolean;
  defaultValue?: string | number | boolean | null;
  suggestedValue?: string | number | boolean | null;
  options?: string[];
  min?: number;
  max?: number;
  step?: number;
}

// ── Reference data for country & phone fields ──

const COUNTRIES = [
  { name: 'Spain', code: 'ES' }, { name: 'United States', code: 'US' }, { name: 'United Kingdom', code: 'GB' },
  { name: 'Germany', code: 'DE' }, { name: 'France', code: 'FR' }, { name: 'Italy', code: 'IT' },
  { name: 'Netherlands', code: 'NL' }, { name: 'Portugal', code: 'PT' }, { name: 'Belgium', code: 'BE' },
  { name: 'Switzerland', code: 'CH' }, { name: 'Austria', code: 'AT' }, { name: 'Sweden', code: 'SE' },
  { name: 'Norway', code: 'NO' }, { name: 'Denmark', code: 'DK' }, { name: 'Finland', code: 'FI' },
  { name: 'Ireland', code: 'IE' }, { name: 'Poland', code: 'PL' }, { name: 'Czech Republic', code: 'CZ' },
  { name: 'Romania', code: 'RO' }, { name: 'Greece', code: 'GR' }, { name: 'Hungary', code: 'HU' },
  { name: 'Luxembourg', code: 'LU' }, { name: 'Canada', code: 'CA' }, { name: 'Mexico', code: 'MX' },
  { name: 'Brazil', code: 'BR' }, { name: 'Argentina', code: 'AR' }, { name: 'Colombia', code: 'CO' },
  { name: 'Chile', code: 'CL' }, { name: 'Peru', code: 'PE' }, { name: 'Japan', code: 'JP' },
  { name: 'China', code: 'CN' }, { name: 'South Korea', code: 'KR' }, { name: 'India', code: 'IN' },
  { name: 'Australia', code: 'AU' }, { name: 'New Zealand', code: 'NZ' }, { name: 'Singapore', code: 'SG' },
  { name: 'Israel', code: 'IL' }, { name: 'United Arab Emirates', code: 'AE' },
  { name: 'Saudi Arabia', code: 'SA' }, { name: 'South Africa', code: 'ZA' },
  { name: 'Turkey', code: 'TR' }, { name: 'Russia', code: 'RU' }, { name: 'Ukraine', code: 'UA' },
  { name: 'Egypt', code: 'EG' }, { name: 'Nigeria', code: 'NG' }, { name: 'Morocco', code: 'MA' },
  { name: 'Thailand', code: 'TH' }, { name: 'Indonesia', code: 'ID' }, { name: 'Philippines', code: 'PH' },
  { name: 'Vietnam', code: 'VN' }, { name: 'Malaysia', code: 'MY' },
];

const CALLING_CODES = [
  { code: '+34', country: 'Spain' }, { code: '+1', country: 'US / Canada' },
  { code: '+44', country: 'UK' }, { code: '+49', country: 'Germany' },
  { code: '+33', country: 'France' }, { code: '+39', country: 'Italy' },
  { code: '+31', country: 'Netherlands' }, { code: '+351', country: 'Portugal' },
  { code: '+32', country: 'Belgium' }, { code: '+41', country: 'Switzerland' },
  { code: '+43', country: 'Austria' }, { code: '+46', country: 'Sweden' },
  { code: '+47', country: 'Norway' }, { code: '+45', country: 'Denmark' },
  { code: '+358', country: 'Finland' }, { code: '+353', country: 'Ireland' },
  { code: '+48', country: 'Poland' }, { code: '+420', country: 'Czech Rep.' },
  { code: '+52', country: 'Mexico' }, { code: '+55', country: 'Brazil' },
  { code: '+54', country: 'Argentina' }, { code: '+81', country: 'Japan' },
  { code: '+86', country: 'China' }, { code: '+82', country: 'South Korea' },
  { code: '+91', country: 'India' }, { code: '+61', country: 'Australia' },
  { code: '+65', country: 'Singapore' }, { code: '+972', country: 'Israel' },
  { code: '+971', country: 'UAE' }, { code: '+27', country: 'South Africa' },
];

interface RenderDbFormArgs {
  formId: string;
  title: string;
  subtitle?: string;
  table: string;
  operation: 'update' | 'insert';
  where?: Record<string, string | number | boolean>;
  fields: DbFormField[];
  reasoning: string;
}

type FormStatus = 'editing' | 'submitting' | 'success' | 'error';

// ── Country combobox with filter-as-you-type ──

function CountryCombobox({
  value,
  onChange,
  disabled,
  inputStyle,
  errBorder,
  tokens,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled: boolean;
  inputStyle: React.CSSProperties;
  errBorder: React.CSSProperties;
  tokens: any;
}) {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => { setQuery(value); }, [value]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(c => c.name.toLowerCase().includes(q) || c.code.toLowerCase() === q);
  }, [query]);

  return (
    <div ref={ref} style={{ position: 'relative' as const }}>
      <input
        type="text"
        value={query}
        onChange={e => {
          setQuery(e.target.value);
          setOpen(true);
          // Allow free text — update value on every keystroke
          onChange(e.target.value);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={e => { if (e.key === 'Escape') setOpen(false); }}
        disabled={disabled}
        placeholder="Type to search countries..."
        style={{ ...inputStyle, ...errBorder }}
      />
      {open && filtered.length > 0 && (
        <div style={{
          position: 'absolute' as const, top: '100%', left: 0, right: 0,
          zIndex: 50, maxHeight: 200, overflowY: 'auto',
          background: tokens.colors.surface, border: `1px solid ${tokens.colors.border}`,
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
        }}>
          {filtered.map(c => (
            <button
              key={c.code}
              type="button"
              onClick={() => { onChange(c.name); setQuery(c.name); setOpen(false); }}
              style={{
                display: 'block', width: '100%', padding: '6px 12px',
                background: 'none', border: 'none', textAlign: 'left',
                cursor: 'pointer', fontSize: 13, fontFamily: tokens.fonts?.ui,
                color: tokens.colors.textPrimary,
              }}
              onMouseEnter={e => (e.currentTarget.style.background = tokens.colors.surfaceAlt || '#f5f5f5')}
              onMouseLeave={e => (e.currentTarget.style.background = 'none')}
            >
              <span style={{ fontWeight: 500 }}>{c.name}</span>
              <span style={{ marginLeft: 6, fontSize: 11, color: tokens.colors.textMuted }}>{c.code}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Phone input: country code select + number ──

function PhoneInput({
  value,
  onChange,
  disabled,
  inputStyle,
  errBorder,
  tokens,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled: boolean;
  inputStyle: React.CSSProperties;
  errBorder: React.CSSProperties;
  tokens: any;
}) {
  // Parse value: "+34 612345678" → code="+34", number="612345678"
  const parsed = useMemo(() => {
    const m = String(value).match(/^(\+\d{1,4})\s*(.*)/);
    return m ? { code: m[1], number: m[2] } : { code: '+34', number: String(value) };
  }, [value]);

  const [code, setCode] = useState(parsed.code);
  const [number, setNumber] = useState(parsed.number);

  useEffect(() => {
    setCode(parsed.code);
    setNumber(parsed.number);
  }, [parsed.code, parsed.number]);

  const update = (newCode: string, newNumber: string) => {
    setCode(newCode);
    setNumber(newNumber);
    onChange(newNumber ? `${newCode} ${newNumber}` : '');
  };

  return (
    <div style={{ display: 'flex', gap: 6, ...errBorder }}>
      <select
        value={code}
        onChange={e => update(e.target.value, number)}
        disabled={disabled}
        style={{ ...inputStyle, width: 110, flexShrink: 0 }}
      >
        {CALLING_CODES.map(c => (
          <option key={c.code} value={c.code}>{c.code} {c.country}</option>
        ))}
      </select>
      <input
        type="tel"
        value={number}
        onChange={e => update(code, e.target.value)}
        disabled={disabled}
        placeholder="612 345 678"
        style={{ ...inputStyle, flex: 1 }}
      />
    </div>
  );
}

function OptionalFieldsSection({ fields, renderField, tokens, font }: {
  fields: DbFormField[];
  renderField: (f: DbFormField) => React.ReactNode;
  tokens: any;
  font: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ marginTop: 4, marginBottom: 12 }}>
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          width: '100%', padding: '8px 0',
          background: 'none', border: 'none', cursor: 'pointer',
          fontSize: 12, fontWeight: 600, fontFamily: font,
          color: tokens.colors.textSecondary, letterSpacing: '0.02em',
        }}
      >
        <span style={{
          display: 'inline-block', transition: 'transform 0.2s',
          transform: open ? 'rotate(90deg)' : 'rotate(0deg)',
          fontSize: 10,
        }}>&#9654;</span>
        Optional fields ({fields.length})
        <span style={{
          flex: 1, height: 1,
          background: tokens.colors.border, marginLeft: 8,
        }} />
      </button>
      {open && (
        <div style={{ paddingTop: 4 }}>
          {fields.map(renderField)}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Editable tag list for JSON string arrays (e.g. ["Initiative A", "Initiative B"])
// ---------------------------------------------------------------------------

function JsonStringArrayEditor({ items, onChange, disabled, tokens, font, errBorder }: {
  items: string[];
  onChange: (next: string[]) => void;
  disabled: boolean;
  tokens: any;
  font: string;
  errBorder: React.CSSProperties;
}) {
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const add = () => {
    const trimmed = draft.trim();
    if (!trimmed || disabled) return;
    onChange([...items, trimmed]);
    setDraft('');
    inputRef.current?.focus();
  };

  const remove = (index: number) => {
    if (disabled) return;
    onChange(items.filter((_, i) => i !== index));
  };

  const blue = tokens.colors.series?.blue || '#014d64';

  return (
    <div style={{
      border: `1px solid ${tokens.colors.border}`,
      borderRadius: 2,
      background: disabled ? (tokens.colors.surfaceAlt || '#f5f5f5') : tokens.colors.bg,
      padding: '8px 10px',
      ...errBorder,
    }}>
      {items.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: items.length ? 8 : 0 }}>
          {items.map((item, i) => (
            <span
              key={i}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 4,
                padding: '4px 8px', fontSize: 12, fontFamily: font,
                background: `${blue}0a`, border: `1px solid ${blue}30`,
                color: tokens.colors.textPrimary, borderRadius: 2,
                lineHeight: 1.3,
              }}
            >
              {item}
              {!disabled && (
                <button
                  type="button"
                  onClick={() => remove(i)}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    padding: '0 0 0 2px', fontSize: 14, lineHeight: 1,
                    color: tokens.colors.textMuted,
                  }}
                  title="Remove"
                >
                  ×
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      {!disabled && (
        <div style={{ display: 'flex', gap: 6 }}>
          <input
            ref={inputRef}
            type="text"
            value={draft}
            onChange={e => setDraft(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
            placeholder="Add item..."
            style={{
              flex: 1, padding: '5px 8px', fontSize: 12, fontFamily: font,
              border: `1px solid ${tokens.colors.border}`, borderRadius: 2,
              background: tokens.colors.bg, color: tokens.colors.textPrimary,
              outline: 'none',
            }}
          />
          <button
            type="button"
            onClick={add}
            disabled={!draft.trim()}
            style={{
              padding: '5px 12px', fontSize: 11, fontWeight: 600,
              fontFamily: font, border: `1px solid ${blue}`,
              background: draft.trim() ? blue : tokens.colors.bg,
              color: draft.trim() ? '#fff' : tokens.colors.textMuted,
              borderRadius: 2, cursor: draft.trim() ? 'pointer' : 'default',
              transition: 'background 0.15s, color 0.15s',
            }}
          >
            + Add
          </button>
        </div>
      )}
    </div>
  );
}

function DbFormTool({ args, tokens }: { args: RenderDbFormArgs; tokens: any }) {
  const { formId, title, subtitle, table, operation, where, fields, reasoning } = args;
  const [status, setStatus] = useState<FormStatus>('editing');
  const [errorMsg, setErrorMsg] = useState('');
  const [rowsAffected, setRowsAffected] = useState(0);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Initialize form values: use suggestedValue if present, else defaultValue
  const [formValues, setFormValues] = useState<Record<string, unknown>>(() => {
    const init: Record<string, unknown> = {};
    for (const f of fields) {
      let val = f.suggestedValue ?? f.defaultValue ?? null;
      if (val != null) {
        // For json fields, stringify objects/arrays so textarea shows proper JSON
        if (f.type === 'json' && typeof val !== 'string') val = JSON.stringify(val, null, 2);
        init[f.name] = val;
      } else if (f.type === 'checkbox') init[f.name] = false;
      else if (f.type === 'multiselect') init[f.name] = '';
      else init[f.name] = '';
    }
    return init;
  });

  const setValue = (name: string, value: unknown) => {
    setFormValues(prev => ({ ...prev, [name]: value }));
    setValidationErrors(prev => { const n = { ...prev }; delete n[name]; return n; });
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    for (const f of fields) {
      const v = formValues[f.name];
      if (f.required && (v === '' || v === null || v === undefined)) {
        errs[f.name] = 'Required';
      }
      if (f.type === 'number' && v !== '' && v != null) {
        if (isNaN(Number(v))) errs[f.name] = 'Must be a number';
        else if (f.min != null && Number(v) < f.min) errs[f.name] = `Min: ${f.min}`;
        else if (f.max != null && Number(v) > f.max) errs[f.name] = `Max: ${f.max}`;
      }
      if (f.type === 'json' && v !== '' && v != null) {
        try { JSON.parse(String(v)); } catch { errs[f.name] = 'Invalid JSON'; }
      }
      if (f.type === 'email' && v !== '' && v != null) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v))) errs[f.name] = 'Invalid email';
      }
      if (f.type === 'url' && v !== '' && v != null) {
        if (!/^https?:\/\/.+/.test(String(v))) errs[f.name] = 'Must start with http:// or https://';
      }
      if (f.type === 'phone' && f.required && v != null) {
        const num = String(v).replace(/^\+\d+\s*/, '');
        if (!num) errs[f.name] = 'Phone number is required';
      }
    }
    setValidationErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setStatus('submitting');
    setErrorMsg('');

    // Build values object, converting types appropriately
    // Empty strings → null for non-text types (PostgreSQL rejects '' for numeric/date/boolean)
    const values: Record<string, unknown> = {};
    for (const f of fields) {
      let v = formValues[f.name];
      if (f.type === 'number') {
        v = (v === '' || v == null) ? null : Number(v);
      } else if (f.type === 'checkbox') {
        v = Boolean(v);
      } else if (f.type === 'date' || f.type === 'datetime') {
        v = (v === '' || v == null) ? null : v;
      } else if (f.type === 'json') {
        // Keep JSON as a string — pg sends strings to json/jsonb columns correctly.
        // JSON.parse() would produce a JS array/object that pg converts to
        // PostgreSQL array syntax ({...}), which json columns reject.
        if (typeof v === 'string') {
          v = v.trim() || null;
        } else if (v != null) {
          v = JSON.stringify(v);
        }
      } else if (f.type === 'multiselect' && typeof v === 'string') {
        const arr = v.split(',').filter(Boolean);
        v = arr.length > 0 ? JSON.stringify(arr) : null;
      }
      values[f.name] = v;
    }

    try {
      const res = await fetch('/api/form-submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formId, table, operation, where, values }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus('success');
        setRowsAffected(data.rowsAffected ?? 0);
      } else {
        setStatus('error');
        setErrorMsg(data.error || 'Unknown error');
      }
    } catch (err: any) {
      setStatus('error');
      setErrorMsg(err.message || 'Network error');
    }
  };

  const accentColor =
    status === 'success' ? (tokens.colors.positive || '#3a9a6e') :
    status === 'error' ? (tokens.colors.negative || '#c15a50') :
    (tokens.colors.series?.blue || '#014d64');

  const locked = status === 'success' || status === 'submitting';
  const font = tokens.fonts?.ui || 'Inter, sans-serif';

  const inputStyle: React.CSSProperties = {
    width: '100%', boxSizing: 'border-box' as const,
    padding: '8px 12px', fontSize: 13, borderRadius: 2,
    border: `1px solid ${tokens.colors.border}`,
    background: locked ? tokens.colors.surfaceAlt || '#f5f5f5' : tokens.colors.bg,
    fontFamily: font, color: tokens.colors.textPrimary,
    outline: 'none', transition: 'border-color 0.15s, box-shadow 0.15s',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 11, fontWeight: 600,
    color: tokens.colors.textSecondary, letterSpacing: '0.02em',
    marginBottom: 4,
  };

  const renderField = (f: DbFormField) => {
    const val = formValues[f.name];
    const err = validationErrors[f.name];
    const errBorder = err ? { border: `1px solid ${tokens.colors.negative}` } : {};
    const hasSuggestion = f.suggestedValue != null && f.suggestedValue !== f.defaultValue;

    return (
      <div key={f.name} style={{ marginBottom: 12 }}>
        <label style={labelStyle}>
          {f.label}
          {f.required && <span style={{ color: tokens.colors.negative, marginLeft: 2 }}>*</span>}
          {hasSuggestion && (
            <span style={{
              marginLeft: 6, fontSize: 10, fontWeight: 500,
              color: tokens.colors.series?.teal || '#01a2d9',
              background: `${tokens.colors.series?.teal || '#01a2d9'}15`,
              padding: '1px 6px',
            }}>
              suggested
            </span>
          )}
        </label>

        {f.type === 'textarea' && (
          <textarea
            value={String(val ?? '')}
            onChange={e => setValue(f.name, e.target.value)}
            disabled={locked}
            placeholder={f.placeholder}
            rows={4}
            style={{ ...inputStyle, ...errBorder, resize: 'vertical' as const }}
          />
        )}

        {f.type === 'json' && (() => {
          // Detect string arrays → render editable tag list instead of raw JSON
          let items: string[] | null = null;
          try {
            const parsed = JSON.parse(String(val || '[]'));
            if (Array.isArray(parsed) && parsed.every((x: unknown) => typeof x === 'string')) {
              items = parsed;
            }
          } catch { /* not valid JSON or not a string array — fall through to textarea */ }

          if (items !== null) {
            return <JsonStringArrayEditor
              items={items}
              onChange={next => setValue(f.name, JSON.stringify(next))}
              disabled={locked}
              tokens={tokens}
              font={font}
              errBorder={errBorder}
            />;
          }

          return (
            <textarea
              value={String(val ?? '')}
              onChange={e => setValue(f.name, e.target.value)}
              disabled={locked}
              placeholder={f.placeholder || '{}'}
              rows={4}
              style={{ ...inputStyle, ...errBorder, fontFamily: tokens.fonts?.mono || 'monospace', fontSize: 12 }}
            />
          );
        })()}

        {f.type === 'number' && (
          <input
            type="number"
            value={val != null ? String(val) : ''}
            onChange={e => setValue(f.name, e.target.value)}
            disabled={locked}
            placeholder={f.placeholder}
            min={f.min} max={f.max} step={f.step}
            style={{ ...inputStyle, ...errBorder }}
          />
        )}

        {f.type === 'text' && (
          <input
            type="text"
            value={String(val ?? '')}
            onChange={e => setValue(f.name, e.target.value)}
            disabled={locked}
            placeholder={f.placeholder}
            style={{ ...inputStyle, ...errBorder }}
          />
        )}

        {f.type === 'date' && (
          <input
            type="date"
            value={String(val ?? '')}
            onChange={e => setValue(f.name, e.target.value)}
            disabled={locked}
            style={{ ...inputStyle, ...errBorder }}
          />
        )}

        {f.type === 'datetime' && (
          <input
            type="datetime-local"
            value={String(val ?? '')}
            onChange={e => setValue(f.name, e.target.value)}
            disabled={locked}
            style={{ ...inputStyle, ...errBorder }}
          />
        )}

        {f.type === 'checkbox' && (
          <button
            type="button"
            onClick={() => !locked && setValue(f.name, !val)}
            disabled={locked}
            style={{
              width: 36, height: 20, borderRadius: 10, border: 'none',
              background: val ? (tokens.colors.series?.blue || '#014d64') : tokens.colors.border,
              cursor: locked ? 'default' : 'pointer',
              position: 'relative' as const, transition: 'background 0.15s',
            }}
          >
            <span style={{
              position: 'absolute' as const, top: 2, left: val ? 18 : 2,
              width: 16, height: 16, borderRadius: '50%',
              background: '#fff', transition: 'left 0.15s',
              boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
            }} />
          </button>
        )}

        {f.type === 'select' && (
          <select
            value={String(val ?? '')}
            onChange={e => setValue(f.name, e.target.value)}
            disabled={locked}
            style={{ ...inputStyle, ...errBorder }}
          >
            <option value="">Select...</option>
            {f.options?.map(opt => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        )}

        {f.type === 'multiselect' && (() => {
          const selected = new Set(String(val || '').split(',').filter(Boolean));
          return (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {f.options?.map(opt => {
                const active = selected.has(opt);
                return (
                  <button
                    key={opt} type="button"
                    disabled={locked}
                    onClick={() => {
                      const next = new Set(selected);
                      if (active) next.delete(opt); else next.add(opt);
                      setValue(f.name, [...next].join(','));
                    }}
                    style={{
                      padding: '5px 12px', fontSize: 12, border: `1px solid ${active ? (tokens.colors.series?.blue || '#014d64') : tokens.colors.border}`,
                      background: active ? `${tokens.colors.series?.blue || '#014d64'}15` : tokens.colors.bg,
                      color: active ? (tokens.colors.series?.blue || '#014d64') : tokens.colors.textSecondary,
                      fontWeight: active ? 600 : 400, fontFamily: font,
                      cursor: locked ? 'default' : 'pointer', borderRadius: 2,
                    }}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          );
        })()}

        {f.type === 'country' && <CountryCombobox value={String(val ?? '')} onChange={v => setValue(f.name, v)} disabled={locked} inputStyle={inputStyle} errBorder={errBorder} tokens={tokens} />}

        {f.type === 'phone' && <PhoneInput value={String(val ?? '')} onChange={v => setValue(f.name, v)} disabled={locked} inputStyle={inputStyle} errBorder={errBorder} tokens={tokens} />}

        {f.type === 'email' && (
          <input
            type="email"
            value={String(val ?? '')}
            onChange={e => setValue(f.name, e.target.value)}
            disabled={locked}
            placeholder={f.placeholder || 'name@example.com'}
            style={{ ...inputStyle, ...errBorder }}
          />
        )}

        {f.type === 'url' && (
          <input
            type="url"
            value={String(val ?? '')}
            onChange={e => setValue(f.name, e.target.value)}
            disabled={locked}
            placeholder={f.placeholder || 'https://'}
            style={{ ...inputStyle, ...errBorder }}
          />
        )}

        {err && (
          <div style={{ fontSize: 11, color: tokens.colors.negative, marginTop: 2 }}>{err}</div>
        )}
      </div>
    );
  };

  return (
    <div style={{
      marginTop: 8,
      background: tokens.colors.surface,
      border: `1px solid ${tokens.colors.borderLight}`,
      boxShadow: tokens.shadows?.card,
      overflow: 'hidden',
    }}>
      {/* Accent bar */}
      <div style={{ height: 4, background: accentColor, width: '100%' }} />

      {/* Header */}
      <div style={{ padding: '10px 16px 0' }}>
        <h3 style={{
          fontSize: 18, fontWeight: 700, color: tokens.colors.textPrimary,
          fontFamily: font, lineHeight: 1.2, letterSpacing: '-0.015em', margin: 0,
        }}>
          {title}
        </h3>
        {subtitle && (
          <p style={{
            fontSize: 13, color: tokens.colors.textMuted,
            fontFamily: font, margin: '2px 0 0', lineHeight: 1.4,
          }}>
            {subtitle}
          </p>
        )}
      </div>

      {/* Form body */}
      <div style={{ padding: '12px 16px' }}>
        {(() => {
          const requiredFields = fields.filter(f => f.required);
          const optionalFields = fields.filter(f => !f.required);
          return (
            <>
              {requiredFields.map(renderField)}
              {optionalFields.length > 0 && (
                <OptionalFieldsSection
                  fields={optionalFields}
                  renderField={renderField}
                  tokens={tokens}
                  font={font}
                />
              )}
            </>
          );
        })()}

        {/* Success banner */}
        {status === 'success' && (
          <div style={{
            padding: '10px 14px', marginBottom: 12,
            background: `${tokens.colors.positive || '#3a9a6e'}10`,
            border: `1px solid ${tokens.colors.positive || '#3a9a6e'}30`,
            fontSize: 13, color: tokens.colors.positive || '#3a9a6e',
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span style={{ fontSize: 16 }}>&#10003;</span>
            Updated {rowsAffected} row{rowsAffected !== 1 ? 's' : ''} in <strong style={{ marginLeft: 2 }}>{table}</strong>
          </div>
        )}

        {/* Error banner */}
        {status === 'error' && (
          <div style={{
            padding: '10px 14px', marginBottom: 12,
            background: `${tokens.colors.negative || '#c15a50'}10`,
            border: `1px solid ${tokens.colors.negative || '#c15a50'}30`,
            fontSize: 13, color: tokens.colors.negative || '#c15a50',
          }}>
            {errorMsg}
          </div>
        )}

        {/* Button row */}
        {status !== 'success' && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            {status === 'error' && (
              <button
                onClick={() => setStatus('editing')}
                style={{
                  padding: '7px 16px', fontSize: 12, fontWeight: 500,
                  border: `1px solid ${tokens.colors.border}`, borderRadius: 2,
                  background: tokens.colors.surface, color: tokens.colors.textSecondary,
                  fontFamily: font, cursor: 'pointer',
                }}
              >
                Edit
              </button>
            )}
            <button
              onClick={handleSubmit}
              disabled={status === 'submitting'}
              style={{
                padding: '7px 20px', fontSize: 12, fontWeight: 600,
                border: 'none', borderRadius: 2,
                background: status === 'submitting' ? tokens.colors.textMuted : (tokens.colors.series?.blue || '#014d64'),
                color: '#fff', fontFamily: font,
                cursor: status === 'submitting' ? 'not-allowed' : 'pointer',
              }}
            >
              {status === 'submitting' ? 'Saving...' : status === 'error' ? 'Retry' : 'Save'}
            </button>
          </div>
        )}
      </div>

      {/* Reasoning footer */}
      <div style={{
        padding: '0 16px 10px', fontSize: 11, color: tokens.colors.textMuted, lineHeight: 1.4,
        borderTop: `1px solid ${tokens.colors.borderLight}`, paddingTop: 8,
      }}>
        {reasoning}
      </div>
    </div>
  );
}

// ── Delete confirmation artifact ──

interface RenderDbDeleteArgs {
  formId: string;
  title: string;
  subtitle?: string;
  table: string;
  where: Record<string, string | number | boolean>;
  previewFields: Array<{ name: string; label: string; value: string | number | boolean | null }>;
  recordCount?: number;
  reasoning: string;
}

type DeleteStatus = 'confirming' | 'deleting' | 'success' | 'error';

function DbDeleteTool({ args, tokens }: { args: RenderDbDeleteArgs; tokens: any }) {
  const { formId, title, subtitle, table, where, previewFields, recordCount = 1, reasoning } = args;
  const [status, setStatus] = useState<DeleteStatus>('confirming');
  const [errorMsg, setErrorMsg] = useState('');
  const [rowsAffected, setRowsAffected] = useState(0);

  const handleDelete = async () => {
    setStatus('deleting');
    setErrorMsg('');

    try {
      const res = await fetch('/api/form-submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ formId, table, operation: 'delete', where, values: {} }),
      });
      const data = await res.json();
      if (data.success) {
        setStatus('success');
        setRowsAffected(data.rowsAffected ?? 0);
      } else {
        setStatus('error');
        setErrorMsg(data.error || 'Unknown error');
      }
    } catch (err: any) {
      setStatus('error');
      setErrorMsg(err.message || 'Network error');
    }
  };

  const negativeColor = tokens.colors.negative || '#c15a50';
  const positiveColor = tokens.colors.positive || '#3a9a6e';
  const accentColor =
    status === 'success' ? positiveColor :
    negativeColor;

  const font = tokens.fonts?.ui || 'Inter, sans-serif';

  return (
    <div style={{
      marginTop: 8,
      background: tokens.colors.surface,
      border: `1px solid ${tokens.colors.borderLight}`,
      boxShadow: tokens.shadows?.card,
      overflow: 'hidden',
    }}>
      {/* Red accent bar */}
      <div style={{ height: 4, background: accentColor, width: '100%' }} />

      {/* Header */}
      <div style={{ padding: '10px 16px 0' }}>
        <h3 style={{
          fontSize: 18, fontWeight: 700, color: tokens.colors.textPrimary,
          fontFamily: font, lineHeight: 1.2, letterSpacing: '-0.015em', margin: 0,
        }}>
          {title}
        </h3>
        {subtitle && (
          <p style={{
            fontSize: 13, color: tokens.colors.textMuted,
            fontFamily: font, margin: '2px 0 0', lineHeight: 1.4,
          }}>
            {subtitle}
          </p>
        )}
      </div>

      {/* Preview fields (read-only) */}
      <div style={{ padding: '12px 16px' }}>
        {previewFields.map(f => (
          <div key={f.name} style={{ marginBottom: 8 }}>
            <div style={{
              fontSize: 11, fontWeight: 600,
              color: tokens.colors.textSecondary, letterSpacing: '0.02em',
              marginBottom: 2,
            }}>
              {f.label}
            </div>
            <div style={{
              padding: '7px 12px', fontSize: 13,
              background: tokens.colors.surfaceAlt || '#f5f5f5',
              border: `1px solid ${tokens.colors.border}`,
              borderRadius: 2, fontFamily: font,
              color: f.value != null ? tokens.colors.textPrimary : tokens.colors.textMuted,
              fontStyle: f.value == null ? 'italic' : 'normal',
            }}>
              {f.value != null ? String(f.value) : 'null'}
            </div>
          </div>
        ))}

        {/* Warning */}
        {status === 'confirming' && (
          <div style={{
            padding: '10px 14px', marginTop: 4, marginBottom: 12,
            background: `${negativeColor}10`,
            border: `1px solid ${negativeColor}30`,
            fontSize: 13, color: negativeColor, lineHeight: 1.5,
          }}>
            This will permanently delete {recordCount} row{recordCount !== 1 ? 's' : ''} from <strong>{table}</strong>. This cannot be undone.
          </div>
        )}

        {/* Success banner */}
        {status === 'success' && (
          <div style={{
            padding: '10px 14px', marginBottom: 12,
            background: `${positiveColor}10`,
            border: `1px solid ${positiveColor}30`,
            fontSize: 13, color: positiveColor,
            display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <span style={{ fontSize: 16 }}>&#10003;</span>
            Deleted {rowsAffected} row{rowsAffected !== 1 ? 's' : ''} from <strong style={{ marginLeft: 2 }}>{table}</strong>
          </div>
        )}

        {/* Error banner */}
        {status === 'error' && (
          <div style={{
            padding: '10px 14px', marginBottom: 12,
            background: `${negativeColor}10`,
            border: `1px solid ${negativeColor}30`,
            fontSize: 13, color: negativeColor,
          }}>
            {errorMsg}
          </div>
        )}

        {/* Buttons */}
        {status !== 'success' && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            {status === 'error' && (
              <button
                onClick={() => setStatus('confirming')}
                style={{
                  padding: '7px 16px', fontSize: 12, fontWeight: 500,
                  border: `1px solid ${tokens.colors.border}`, borderRadius: 2,
                  background: tokens.colors.surface, color: tokens.colors.textSecondary,
                  fontFamily: font, cursor: 'pointer',
                }}
              >
                Back
              </button>
            )}
            <button
              onClick={handleDelete}
              disabled={status === 'deleting'}
              style={{
                padding: '7px 20px', fontSize: 12, fontWeight: 600,
                border: 'none', borderRadius: 2,
                background: status === 'deleting' ? tokens.colors.textMuted : negativeColor,
                color: '#fff', fontFamily: font,
                cursor: status === 'deleting' ? 'not-allowed' : 'pointer',
              }}
            >
              {status === 'deleting' ? 'Deleting...' : status === 'error' ? 'Retry Delete' : 'Confirm Delete'}
            </button>
          </div>
        )}
      </div>

      {/* Reasoning footer */}
      <div style={{
        padding: '0 16px 10px', fontSize: 11, color: tokens.colors.textMuted, lineHeight: 1.4,
        borderTop: `1px solid ${tokens.colors.borderLight}`, paddingTop: 8,
      }}>
        {reasoning}
      </div>
    </div>
  );
}

interface UpdateComponentArgs {
  componentId: string;
  propsUpdate: Record<string, unknown>;
}

function UpdateTool({ args }: { args: UpdateComponentArgs }) {
  React.useEffect(() => {
    dispatchComponentUpdate(args.componentId, args.propsUpdate);
  }, [args.componentId, args.propsUpdate]);
  return null;
}

// --- Workspace tool renderer ---

const WORKSPACE_ICONS: Record<string, string> = {
  read_file: '📄',
  write_file: '💾',
  list_files: '📁',
  run_code: '⚡',
};

const WORKSPACE_LABELS: Record<string, string> = {
  read_file: 'Reading file',
  write_file: 'Writing file',
  list_files: 'Listing files',
  run_code: 'Running code',
};

interface WorkspaceOutput {
  // read_file
  path?: string;
  size?: number;
  content?: string;
  // write_file
  written?: boolean;
  bytes?: number;
  // list_files
  items?: Array<{ name: string; type: string }>;
  // run_code
  success?: boolean;
  description?: string;
  stdout?: string;
  stderr?: string;
  // shared
  error?: string;
}

function WorkspaceTool({
  toolName,
  state,
  input: toolInput,
  output: rawOutput,
  tokens,
}: {
  toolName: string;
  state: string;
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  tokens: any;
}) {
  const [expanded, setExpanded] = useState(false);
  const output = rawOutput as WorkspaceOutput | undefined;
  const icon = WORKSPACE_ICONS[toolName] || '🔧';
  const label = WORKSPACE_LABELS[toolName] || toolName;
  const isRunning = state !== 'output-available' && state !== 'output-error';
  const hasError = state === 'output-error' || (output && 'error' in output);

  const path = (toolInput.path as string) || '';
  const runtime = (toolInput.runtime as string) || '';
  const description = (toolInput.description as string) || '';

  // Build summary line
  let summary = '';
  if (toolName === 'read_file') summary = path;
  else if (toolName === 'write_file') summary = path;
  else if (toolName === 'list_files') summary = path || '.';
  else if (toolName === 'run_code') summary = `${runtime}: ${description}`;

  return (
    <div style={{
      marginTop: 4,
      border: `1px solid ${hasError ? tokens.colors.negative + '40' : tokens.colors.borderLight}`,
      background: tokens.colors.surface,
      fontSize: 12,
      fontFamily: tokens.fonts?.ui || 'Inter, sans-serif',
    }}>
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          width: '100%', padding: '6px 12px',
          background: 'none', border: 'none', cursor: 'pointer',
          fontFamily: 'inherit', textAlign: 'left',
        }}
      >
        <span style={{ fontSize: 13 }}>{icon}</span>
        <span style={{ fontWeight: 600, color: tokens.colors.textSecondary, fontSize: 11 }}>
          {label}
        </span>
        <span style={{
          fontSize: 11, color: tokens.colors.textMuted,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const,
          flex: 1,
        }}>
          {summary}
        </span>
        {isRunning && (
          <span style={{
            width: 6, height: 6, borderRadius: '50%',
            background: tokens.colors.series?.teal || '#01a2d9',
            animation: 'pulse 1.5s infinite',
          }} />
        )}
        {hasError && (
          <span style={{ fontSize: 10, color: tokens.colors.negative, fontWeight: 600 }}>ERROR</span>
        )}
        <span style={{
          fontSize: 10, color: tokens.colors.textMuted,
          transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.15s',
        }}>
          &#9660;
        </span>
      </button>

      {/* Expanded content */}
      {expanded && output && (
        <div style={{
          padding: '0 12px 8px',
          borderTop: `1px solid ${tokens.colors.borderLight}`,
        }}>
          {/* run_code: show stdout/stderr */}
          {toolName === 'run_code' && (
            <div>
              {output.stdout && (
                <pre style={{
                  fontSize: 11, lineHeight: 1.4,
                  fontFamily: tokens.fonts?.mono || 'monospace',
                  color: tokens.colors.textPrimary,
                  background: tokens.colors.surfaceAlt,
                  padding: 8, marginTop: 6,
                  overflow: 'auto', maxHeight: 240,
                  whiteSpace: 'pre-wrap' as const,
                  wordBreak: 'break-word' as const,
                }}>
                  {String(output.stdout)}
                </pre>
              )}
              {output.stderr && (
                <pre style={{
                  fontSize: 11, lineHeight: 1.4,
                  fontFamily: tokens.fonts?.mono || 'monospace',
                  color: tokens.colors.negative,
                  background: `${tokens.colors.negative}08`,
                  padding: 8, marginTop: 4,
                  overflow: 'auto', maxHeight: 120,
                  whiteSpace: 'pre-wrap' as const,
                }}>
                  {String(output.stderr)}
                </pre>
              )}
            </div>
          )}

          {/* read_file: show content preview */}
          {toolName === 'read_file' && output.content && (
            <pre style={{
              fontSize: 11, lineHeight: 1.4,
              fontFamily: tokens.fonts?.mono || 'monospace',
              color: tokens.colors.textPrimary,
              background: tokens.colors.surfaceAlt,
              padding: 8, marginTop: 6,
              overflow: 'auto', maxHeight: 200,
              whiteSpace: 'pre-wrap' as const,
              wordBreak: 'break-word' as const,
            }}>
              {String(output.content).slice(0, 2000)}
              {String(output.content).length > 2000 ? '\n... (truncated)' : ''}
            </pre>
          )}

          {/* write_file: show confirmation */}
          {toolName === 'write_file' && output.written && (
            <div style={{ fontSize: 11, color: tokens.colors.positive, marginTop: 6 }}>
              Written {output.bytes} bytes to {String(output.path)}
            </div>
          )}

          {/* list_files: show items */}
          {toolName === 'list_files' && output.items && (
            <div style={{ marginTop: 6 }}>
              {output.items.map((item, i) => (
                <div key={i} style={{
                  fontSize: 11, padding: '2px 0',
                  color: item.type === 'directory' ? tokens.colors.series?.blue : tokens.colors.textPrimary,
                }}>
                  {item.type === 'directory' ? '📁 ' : '📄 '}{item.name}
                </div>
              ))}
            </div>
          )}

          {/* Error output */}
          {output.error && (
            <div style={{
              fontSize: 11, color: tokens.colors.negative, marginTop: 6,
              padding: 8, background: `${tokens.colors.negative}08`,
            }}>
              {String(output.error)}
            </div>
          )}
        </div>
      )}

      <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }`}</style>
    </div>
  );
}

// --- Database tool renderer ---

const DB_ICONS: Record<string, string> = {
  inspect_database: '\u{1F50D}',
  preview_table: '\u{1F4CB}',
  query_database: '\u{1F4BE}',
};

const DB_LABELS: Record<string, string> = {
  inspect_database: 'Inspecting schema',
  preview_table: 'Previewing table',
  query_database: 'Running query',
};

interface DbColumn { name: string; type?: string; dataType?: string; nullable?: boolean; primaryKey?: boolean; foreignKey?: string; }
interface DbTableInfo { name: string; rowCountEstimate?: number; columns: DbColumn[]; }

function DatabaseTool({
  toolName,
  state,
  input: toolInput,
  output: rawOutput,
  tokens,
}: {
  toolName: string;
  state: string;
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  tokens: any;
}) {
  const [expanded, setExpanded] = useState(true);
  const output = rawOutput as Record<string, any> | undefined;
  const icon = DB_ICONS[toolName] || '\u{1F5C4}';
  const label = DB_LABELS[toolName] || toolName;
  const isRunning = state !== 'output-available' && state !== 'output-error';
  const hasError = state === 'output-error' || (output && output.error);

  // Build summary
  let summary = '';
  if (toolName === 'preview_table') summary = (toolInput.table as string) || '';
  else if (toolName === 'query_database') summary = (toolInput.description as string) || '';
  else if (toolName === 'inspect_database') summary = 'database schema';

  return (
    <div style={{
      marginTop: 4,
      border: `1px solid ${hasError ? tokens.colors.negative + '40' : tokens.colors.borderLight}`,
      background: tokens.colors.surface,
      fontSize: 12,
      fontFamily: tokens.fonts?.ui || 'Inter, sans-serif',
    }}>
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          width: '100%', padding: '6px 12px',
          background: 'none', border: 'none', cursor: 'pointer',
          fontFamily: 'inherit', textAlign: 'left',
        }}
      >
        <span style={{ fontSize: 13 }}>{icon}</span>
        <span style={{ fontWeight: 600, color: tokens.colors.textSecondary, fontSize: 11 }}>
          {label}
        </span>
        <span style={{
          fontSize: 11, color: tokens.colors.textMuted,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' as const,
          flex: 1,
        }}>
          {summary}
        </span>
        {isRunning && (
          <span style={{
            width: 6, height: 6, borderRadius: '50%',
            background: tokens.colors.series?.teal || '#01a2d9',
            animation: 'pulse 1.5s infinite',
          }} />
        )}
        {hasError && (
          <span style={{ fontSize: 10, color: tokens.colors.negative, fontWeight: 600 }}>ERROR</span>
        )}
        {output && output.durationMs != null && (
          <span style={{
            fontSize: 10, color: tokens.colors.textMuted,
            background: tokens.colors.surfaceAlt, padding: '1px 5px',
          }}>
            {output.durationMs}ms
          </span>
        )}
        <span style={{
          fontSize: 10, color: tokens.colors.textMuted,
          transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.15s',
        }}>
          &#9660;
        </span>
      </button>

      {/* Expanded content */}
      {expanded && output && (
        <div style={{
          borderTop: `1px solid ${tokens.colors.borderLight}`,
        }}>
          {/* inspect_database: schema card */}
          {toolName === 'inspect_database' && output.success && output.tables && (
            <DbSchemaView tables={output.tables as DbTableInfo[]} tokens={tokens} />
          )}

          {/* preview_table / query_database: results table */}
          {(toolName === 'preview_table' || toolName === 'query_database') && output.success && output.rows && (
            <DbResultsTable
              columns={(output.columns as DbColumn[]) || []}
              rows={(output.rows as Record<string, unknown>[]) || []}
              rowCount={output.rowCount as number}
              truncated={output.truncated as boolean}
              sql={toolName === 'query_database' ? (output.sql as string) : undefined}
              tokens={tokens}
            />
          )}

          {/* Error */}
          {output.error && (
            <div style={{
              padding: '8px 12px', fontSize: 11,
              color: tokens.colors.negative,
              background: `${tokens.colors.negative}08`,
            }}>
              {String(output.error)}
            </div>
          )}
        </div>
      )}

      <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }`}</style>
    </div>
  );
}

function DbSchemaView({ tables, tokens }: { tables: DbTableInfo[]; tokens: any }) {
  const [expandedTable, setExpandedTable] = useState<string | null>(null);

  return (
    <div style={{ padding: '6px 12px 8px' }}>
      <div style={{ fontSize: 11, color: tokens.colors.textMuted, marginBottom: 6 }}>
        {tables.length} table{tables.length !== 1 ? 's' : ''}
      </div>
      {tables.map(table => (
        <div key={table.name} style={{
          marginBottom: 4,
          border: `1px solid ${tokens.colors.borderLight}`,
        }}>
          <button
            onClick={() => setExpandedTable(expandedTable === table.name ? null : table.name)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              width: '100%', padding: '5px 8px',
              background: tokens.colors.surfaceAlt, border: 'none', cursor: 'pointer',
              fontFamily: 'inherit', textAlign: 'left',
            }}
          >
            <span style={{ fontWeight: 600, fontSize: 12, color: tokens.colors.textPrimary }}>
              {table.name}
            </span>
            <span style={{ fontSize: 10, color: tokens.colors.textMuted }}>
              {table.columns.length} col{table.columns.length !== 1 ? 's' : ''}
            </span>
            {table.rowCountEstimate != null && table.rowCountEstimate >= 0 && (
              <span style={{ fontSize: 10, color: tokens.colors.textMuted }}>
                ~{table.rowCountEstimate.toLocaleString()} rows
              </span>
            )}
            <span style={{
              marginLeft: 'auto', fontSize: 10, color: tokens.colors.textMuted,
              transform: expandedTable === table.name ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.15s',
            }}>
              &#9660;
            </span>
          </button>
          {expandedTable === table.name && (
            <div style={{ padding: '4px 8px 6px' }}>
              {table.columns.map(col => (
                <div key={col.name} style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '2px 0', fontSize: 11,
                }}>
                  <span style={{
                    color: tokens.colors.textPrimary, fontWeight: col.primaryKey ? 600 : 400,
                    fontFamily: tokens.fonts?.mono || 'monospace',
                  }}>
                    {col.primaryKey ? '\u{1F511} ' : ''}{col.name}
                  </span>
                  <span style={{
                    fontSize: 10, padding: '0 4px',
                    background: `${tokens.colors.series?.teal || '#01a2d9'}15`,
                    color: tokens.colors.series?.teal || '#01a2d9',
                    fontFamily: tokens.fonts?.mono || 'monospace',
                  }}>
                    {col.type || col.dataType}
                  </span>
                  {col.nullable && (
                    <span style={{ fontSize: 9, color: tokens.colors.textMuted }}>nullable</span>
                  )}
                  {col.foreignKey && (
                    <span style={{
                      fontSize: 9, color: tokens.colors.series?.violet || '#7e6bae',
                      fontStyle: 'italic',
                    }}>
                      FK → {col.foreignKey}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function DbResultsTable({
  columns,
  rows,
  rowCount,
  truncated,
  sql,
  tokens,
}: {
  columns: DbColumn[];
  rows: Record<string, unknown>[];
  rowCount: number;
  truncated: boolean;
  sql?: string;
  tokens: any;
}) {
  const [showSql, setShowSql] = useState(false);
  const colNames = columns.length > 0
    ? columns.map(c => c.name)
    : rows.length > 0 ? Object.keys(rows[0]) : [];

  return (
    <div>
      {/* SQL preview toggle */}
      {sql && (
        <div style={{ padding: '4px 12px', borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
          <button
            onClick={() => setShowSql(!showSql)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: 10, color: tokens.colors.textMuted, fontFamily: 'inherit',
              padding: 0,
            }}
          >
            {showSql ? 'Hide' : 'Show'} SQL
          </button>
          {showSql && (
            <pre style={{
              fontSize: 11, lineHeight: 1.4,
              fontFamily: tokens.fonts?.mono || 'monospace',
              color: tokens.colors.textSecondary,
              background: tokens.colors.surfaceAlt,
              padding: 8, marginTop: 4,
              overflow: 'auto', maxHeight: 120,
              whiteSpace: 'pre-wrap' as const,
              wordBreak: 'break-word' as const,
            }}>
              {sql}
            </pre>
          )}
        </div>
      )}

      {/* Results table */}
      <div style={{ overflowX: 'auto', padding: '0 12px 8px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 11, fontFamily: tokens.fonts?.ui, marginTop: 6 }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
              {colNames.map(col => {
                const colMeta = columns.find(c => c.name === col);
                return (
                  <th key={col} style={{
                    padding: '5px 8px', textAlign: 'left', fontWeight: 600,
                    color: tokens.colors.textSecondary, fontSize: 10,
                    textTransform: 'uppercase' as const, letterSpacing: '0.04em',
                    whiteSpace: 'nowrap' as const,
                  }}>
                    {col}
                    {colMeta && (colMeta.type || colMeta.dataType) && (
                      <span style={{
                        marginLeft: 4, fontWeight: 400,
                        color: tokens.colors.textMuted, fontSize: 9,
                        textTransform: 'lowercase' as const,
                      }}>
                        {colMeta.type || colMeta.dataType}
                      </span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, 20).map((row, ri) => (
              <tr key={ri} style={{ borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
                {colNames.map(col => {
                  const val = row[col];
                  const isNull = val === null || val === undefined;
                  const display = isNull ? 'null' :
                    typeof val === 'number' ? (Number.isInteger(val) ? String(val) : val.toFixed(2)) :
                    String(val);
                  return (
                    <td key={col} style={{
                      padding: '4px 8px',
                      color: isNull ? tokens.colors.textMuted : tokens.colors.textPrimary,
                      fontStyle: isNull ? 'italic' : 'normal',
                      whiteSpace: 'nowrap' as const, maxWidth: 200,
                      overflow: 'hidden', textOverflow: 'ellipsis',
                      fontFamily: typeof val === 'number' ? (tokens.fonts?.mono || 'monospace') : 'inherit',
                    }}>
                      {display}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div style={{
        padding: '4px 12px 6px',
        fontSize: 10, color: tokens.colors.textMuted,
        display: 'flex', gap: 8,
        borderTop: `1px solid ${tokens.colors.borderLight}`,
      }}>
        <span>{rowCount} row{rowCount !== 1 ? 's' : ''}</span>
        {rows.length > 20 && <span>({rows.length - 20} more not shown)</span>}
        {truncated && <span style={{ color: tokens.colors.warning }}>Results truncated at 100 rows</span>}
      </div>
    </div>
  );
}

// --- Skeleton for partial streaming ---

function ToolSkeleton({
  toolName,
  partialArgs,
  tokens,
}: {
  toolName: string;
  partialArgs: unknown;
  tokens: any;
}) {
  const args = (partialArgs || {}) as Record<string, unknown>;
  const title = typeof args.title === 'string' ? args.title : undefined;

  return (
    <div style={{ marginTop: 4 }}>
      {title && (
        <div style={{ fontSize: 12, fontWeight: 600, color: tokens.colors.textPrimary, marginBottom: 4 }}>
          {title}
        </div>
      )}
      <div
        style={{
          height: toolName === 'render_chart' ? 180 : toolName === 'render_db_form' || toolName === 'render_db_delete' ? 120 : 80,
          borderRadius: 6,
          background: `linear-gradient(90deg, ${tokens.colors.surfaceAlt} 25%, ${tokens.colors.surface} 50%, ${tokens.colors.surfaceAlt} 75%)`,
          backgroundSize: '200% 100%',
          animation: 'shimmer 1.5s infinite',
        }}
      />
      <style>{`@keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }`}</style>
    </div>
  );
}
