import React, { useState, useCallback, useMemo } from 'react';
import { ds, cardStyle, badgeStyle } from './docs.styles';
import { DocsShell } from './DocsShell';
import { SectionHeader, ChevronIcon } from './shared';
import { CoverageSection } from './sections/CoverageSection';
import { AuditMatrixSection } from './sections/AuditMatrixSection';

type ChartAuditRow = import('./coverageScanner').ChartAuditRow;
type CoverageGroup = import('./coverageScanner').CoverageGroup;
type AuditMetricGroup = import('./coverageScanner').AuditMetricGroup;
type RuleMeta = import('./coverageScanner').RuleMeta;

/** All scanner exports bundled for prop-drilling */
export interface AuditData {
  chartAudit: ChartAuditRow[];
  totalCharts: number;
  coverageGroups: CoverageGroup[];
  metricGroups: AuditMetricGroup[];
  metricLabels: Record<string, string>;
  rulesMeta: Record<string, RuleMeta>;
  supersededRules: Set<string>;
  supersessionMap: Record<string, string[]>;
  columnTotals: Record<string, number>;
}

/* ═══════════════════ SessionStorage cache ═══════════════════ */

const CACHE_KEY = 'anlak-audit-data';

interface SerializedAuditData extends Omit<AuditData, 'supersededRules'> {
  supersededRules: string[];
}

function saveToCache(d: AuditData) {
  try {
    const serialized: SerializedAuditData = {
      ...d,
      supersededRules: [...d.supersededRules],
    };
    sessionStorage.setItem(CACHE_KEY, JSON.stringify(serialized));
  } catch { /* quota exceeded — ignore */ }
}

function loadFromCache(): AuditData | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed: SerializedAuditData = JSON.parse(raw);
    return { ...parsed, supersededRules: new Set(parsed.supersededRules) };
  } catch {
    return null;
  }
}

/* ═══════════════════ Filter Presets ═══════════════════ */

const FILTER_PRESETS = [
  { id: 'missing-resolve', label: 'Missing resolveData', ruleId: 'D7' },
  { id: 'hardcoded-colors', label: 'Has hardcoded colors', ruleId: 'S4', invert: true },
  { id: 'no-meta', label: 'No meta file', ruleId: 'T1' },
  { id: 'no-tooltip', label: 'Missing tooltip', ruleId: 'C20' },
  { id: 'no-chartsetup', label: 'No useChartSetup', ruleId: 'C16' },
] as const;

/* ═══════════════════ Audit Page ═══════════════════ */

export function AuditPage() {
  const [data, setData] = useState<AuditData | null>(loadFromCache);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>(null);

  const audit = data?.chartAudit ?? [];

  const handleRunAudit = useCallback(() => {
    setLoading(true);
    setError(null);
    import('./coverageScanner')
      .then((m) => {
        const d: AuditData = {
          chartAudit: m.CHART_AUDIT,
          totalCharts: m.TOTAL_CHARTS,
          coverageGroups: m.DYNAMIC_COVERAGE_GROUPS,
          metricGroups: m.AUDIT_METRIC_GROUPS,
          metricLabels: m.AUDIT_METRIC_LABELS,
          rulesMeta: m.RULES_META,
          supersededRules: m.SUPERSEDED_RULES,
          supersessionMap: m.SUPERSESSION_MAP,
          columnTotals: m.COLUMN_TOTALS,
        };
        setData(d);
        saveToCache(d);
      })
      .catch((err) => {
        console.error('[AuditPage] Failed to load coverageScanner:', err);
        setError(err?.message ?? 'Failed to load audit data');
      })
      .finally(() => setLoading(false));
  }, []);

  // CSV export handler
  const handleExportCsv = () => {
    if (!audit.length) return;
    // Build header from rule IDs + folder + score
    const ruleIds = Object.keys(audit[0]).filter(k => !k.startsWith('_') && k !== 'folder' && k !== 'score' && k !== 'maxScore' && k !== 'hasSchema');
    const header = ['folder', 'score', 'maxScore', 'hasSchema', ...ruleIds].join(',');
    const rows = audit.map(r => {
      const vals = ['folder', 'score', 'maxScore', 'hasSchema', ...ruleIds].map(k => {
        const v = r[k];
        if (typeof v === 'boolean') return v ? '1' : '0';
        if (typeof v === 'number') return String(v);
        if (typeof v === 'string') return `"${v.replace(/"/g, '""')}"`;
        return '';
      });
      return vals.join(',');
    });
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'chart-audit-matrix.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Compute preset counts
  const presetCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of FILTER_PRESETS) {
      if ('invert' in p && p.invert) {
        counts[p.id] = audit.filter(r => r[p.ruleId] !== true).length;
      } else {
        counts[p.id] = audit.filter(r => r[p.ruleId] !== true).length;
      }
    }
    return counts;
  }, [audit]);

  return (
    <DocsShell activePage="/docs/audit">
      <SectionHeader number={1} title="Audit Dashboard" />

      <p style={{ fontSize: 14, color: ds.textMuted, marginBottom: 28, maxWidth: 640, lineHeight: 1.6 }}>
        Track migration progress across {audit.length || '—'} charts. Coverage is computed from chart_rules.toml via audit_chart.py.
      </p>

      {/* ─── Run / Refresh button ─── */}
      {!data && (
        <button
          onClick={handleRunAudit}
          disabled={loading}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 22px',
            fontSize: 13,
            fontWeight: 600,
            fontFamily: ds.fontCode,
            color: loading ? ds.textDim : '#fff',
            background: loading ? ds.surface : '#014d64',
            border: `1px solid ${loading ? ds.border : '#014d64'}`,
            borderRadius: 8,
            cursor: loading ? 'default' : 'pointer',
            marginBottom: 28,
          }}
        >
          {loading ? (
            <>
              <svg width={14} height={14} viewBox="0 0 14 14" fill="none" style={{ animation: 'spin 1s linear infinite' }}>
                <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth={1.5} strokeDasharray="20 12" />
              </svg>
              Loading audit data…
            </>
          ) : (
            <>
              <svg width={14} height={14} viewBox="0 0 14 14" fill="none">
                <path d="M7 1v4l2.5-1.5M7 1A6 6 0 1 0 13 7" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Run Audit
            </>
          )}
        </button>
      )}

      {error && (
        <div style={{
          padding: '10px 16px', marginBottom: 20,
          background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8,
          fontSize: 13, color: '#991b1b', fontFamily: ds.fontCode,
        }}>
          {error}
        </div>
      )}

      {data && (
        <>
          {/* ─── Toolbar: presets + CSV export + refresh ─── */}
          <div style={{
            display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 28,
          }}>
            <span style={{
              fontSize: 11, fontWeight: 600, color: ds.textDim,
              textTransform: 'uppercase' as const, letterSpacing: '0.06em',
              marginRight: 4,
            }}>
              Quick filters:
            </span>

            {FILTER_PRESETS.map(p => {
              const count = presetCounts[p.id] ?? 0;
              const isActive = activePreset === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setActivePreset(isActive ? null : p.id)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '5px 12px',
                    fontSize: 12,
                    fontWeight: isActive ? 600 : 400,
                    fontFamily: ds.fontCode,
                    color: isActive ? ds.accent : ds.textMuted,
                    background: isActive ? ds.accentMuted : ds.surface,
                    border: `1px solid ${isActive ? ds.accent + '40' : ds.border}`,
                    borderRadius: 6,
                    cursor: 'pointer',
                    transition: `all ${ds.transition.fast}`,
                  }}
                >
                  {p.label}
                  <span style={{
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '1px 5px',
                    borderRadius: 4,
                    background: count > 0 ? '#fef2f2' : '#f0fdf4',
                    color: count > 0 ? '#dc2626' : '#16a34a',
                  }}>
                    {count}
                  </span>
                </button>
              );
            })}

            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <button
                onClick={handleRunAudit}
                disabled={loading}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 14px',
                  fontSize: 12,
                  fontWeight: 600,
                  fontFamily: ds.fontCode,
                  color: loading ? ds.textDim : ds.text,
                  background: ds.surface,
                  border: `1px solid ${ds.border}`,
                  borderRadius: 6,
                  cursor: loading ? 'default' : 'pointer',
                  opacity: loading ? 0.5 : 1,
                }}
              >
                <svg width={14} height={14} viewBox="0 0 14 14" fill="none" style={loading ? { animation: 'spin 1s linear infinite' } : undefined}>
                  <path d="M7 1v4l2.5-1.5M7 1A6 6 0 1 0 13 7" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Refresh
              </button>
              <button
                onClick={handleExportCsv}
                disabled={!audit.length}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 14px',
                  fontSize: 12,
                  fontWeight: 600,
                  fontFamily: ds.fontCode,
                  color: audit.length ? ds.text : ds.textDim,
                  background: ds.surface,
                  border: `1px solid ${ds.border}`,
                  borderRadius: 6,
                  cursor: audit.length ? 'pointer' : 'default',
                  opacity: audit.length ? 1 : 0.5,
                }}
              >
                <svg width={14} height={14} viewBox="0 0 14 14" fill="none">
                  <path d="M7 2v7M4 6l3 3 3-3M2 11h10" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Export CSV
              </button>
            </div>
          </div>

          {/* ─── Active filter banner ─── */}
          {activePreset && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 16px',
              marginBottom: 20,
              background: ds.accentMuted,
              border: `1px solid ${ds.accent}20`,
              borderRadius: ds.pillRadius,
            }}>
              <span style={{ fontSize: 13, color: ds.text }}>
                Showing charts where <strong>{FILTER_PRESETS.find(p => p.id === activePreset)?.label}</strong>
              </span>
              <span style={{
                fontFamily: ds.fontCode, fontSize: 12, fontWeight: 600,
                color: ds.accent,
              }}>
                ({presetCounts[activePreset] ?? 0} charts)
              </span>
              <button
                onClick={() => setActivePreset(null)}
                style={{
                  marginLeft: 'auto',
                  padding: '2px 8px',
                  fontSize: 11,
                  background: ds.surface,
                  border: `1px solid ${ds.border}`,
                  borderRadius: 4,
                  color: ds.textMuted,
                  cursor: 'pointer',
                  fontFamily: ds.fontCode,
                }}
              >
                Clear
              </button>
            </div>
          )}

          {/* ─── Coverage Dashboard ─── */}
          <CoverageSection data={data} />

          {/* ─── Full Audit Matrix ─── */}
          <AuditMatrixSection data={data} />
        </>
      )}
    </DocsShell>
  );
}
