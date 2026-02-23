import React, { useState, useMemo } from 'react';
import { SectionHeader } from '../shared';
import { ds, cardStyle } from '../docs.styles';
import type { AuditData } from '../AuditPage';

type ChartAuditRow = import('../coverageScanner').ChartAuditRow;
type AuditMetricGroup = import('../coverageScanner').AuditMetricGroup;
type RuleMeta = import('../coverageScanner').RuleMeta;

const GROUP_COLORS: Record<string, string> = {
  'Data file (.data.ts)': '#3a9a6e',
  'Styles file (.styles.ts)': '#d4a340',
  'Motion file (.motion.ts)': '#76c0c1',
  'Component file (.tsx)': '#4a93b6',
  'Meta file (.meta.ts)': '#b85e80',
};

const DOT_SIZE = 16;

function StatusDot({ status }: { status: string }) {
  if (status === 'PASS') {
    return (
      <span style={{
        display: 'inline-block', width: DOT_SIZE, height: DOT_SIZE,
        borderRadius: DOT_SIZE / 2, background: '#dcfce7',
        textAlign: 'center', lineHeight: `${DOT_SIZE}px`, fontSize: 10,
      }}>
        <span style={{ color: '#16a34a' }}>&#10003;</span>
      </span>
    );
  }
  if (status === 'SKIP') {
    return (
      <span style={{
        display: 'inline-block', width: DOT_SIZE, height: DOT_SIZE,
        borderRadius: DOT_SIZE / 2, background: '#f3f4f6',
        textAlign: 'center', lineHeight: `${DOT_SIZE}px`, fontSize: 10,
      }}>
        <span style={{ color: '#9ca3af' }}>—</span>
      </span>
    );
  }
  return (
    <span style={{
      display: 'inline-block', width: DOT_SIZE, height: DOT_SIZE,
      borderRadius: DOT_SIZE / 2, background: '#fef2f2',
      textAlign: 'center', lineHeight: `${DOT_SIZE}px`, fontSize: 10,
    }}>
      <span style={{ color: '#dc2626' }}>&#10005;</span>
    </span>
  );
}

type SortConfig = { key: string; dir: 'asc' | 'desc' } | null;

export function AuditMatrixSection({ data }: { data: AuditData }) {
  const audit = data.chartAudit;
  const metricGroups = data.metricGroups;
  const rulesMeta = data.rulesMeta;
  const supersededRules = data.supersededRules;
  const columnTotalsData = data.columnTotals;

  const [search, setSearch] = useState('');
  const [hiddenGroups, setHiddenGroups] = useState<Set<string>>(new Set());
  const [sort, setSort] = useState<SortConfig>(null);
  // Smart column toggles
  const [hideSuperseded, setHideSuperseded] = useState(true);
  const [hideFullPass, setHideFullPass] = useState(true);
  const [errorsOnly, setErrorsOnly] = useState(false);

  // All rule IDs across groups
  const allRuleIds = useMemo(() => {
    return metricGroups.flatMap(g => g.keys);
  }, [metricGroups]);

  // Determine which columns to show based on toggles
  const visibleRuleIds = useMemo(() => {
    let ids = metricGroups
      .filter(g => !hiddenGroups.has(g.group))
      .flatMap(g => g.keys);

    if (hideSuperseded) {
      ids = ids.filter(id => !supersededRules.has(id));
    }
    if (hideFullPass && audit.length > 0) {
      ids = ids.filter(id => {
        const total = columnTotalsData[id] ?? 0;
        return total < audit.length;
      });
    }
    if (errorsOnly) {
      ids = ids.filter(id => {
        const rule = rulesMeta[id];
        return rule?.severity === 'error';
      });
    }
    return ids;
  }, [metricGroups, hiddenGroups, hideSuperseded, hideFullPass, errorsOnly, supersededRules, columnTotalsData, rulesMeta, audit.length]);

  const chartScore = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of audit) {
      map.set(row.folder, row.score);
    }
    return map;
  }, [audit]);

  const chartMaxScore = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of audit) {
      map.set(row.folder, row.maxScore);
    }
    return map;
  }, [audit]);

  const filtered = useMemo(() => {
    let rows = audit;
    if (search) {
      const q = search.toLowerCase();
      rows = rows.filter(r => r.folder.toLowerCase().includes(q));
    }
    if (sort) {
      rows = [...rows].sort((a, b) => {
        let cmp: number;
        if (sort.key === '_score') {
          cmp = (a.score) - (b.score);
        } else {
          const va = a[sort.key];
          const vb = b[sort.key];
          if (typeof va === 'boolean' && typeof vb === 'boolean') {
            cmp = (va === vb) ? 0 : va ? -1 : 1;
          } else {
            cmp = String(va).localeCompare(String(vb));
          }
        }
        return sort.dir === 'asc' ? cmp : -cmp;
      });
    }
    return rows;
  }, [audit, search, sort]);

  const columnTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const k of allRuleIds) {
      totals[k] = audit.filter(r => r[k] === true).length;
    }
    return totals;
  }, [audit, allRuleIds]);

  const toggleGroup = (group: string) => {
    setHiddenGroups(prev => {
      const next = new Set(prev);
      if (next.has(group)) next.delete(group); else next.add(group);
      return next;
    });
  };

  const handleSort = (key: string) => {
    setSort(prev => {
      if (prev?.key === key) {
        if (prev.dir === 'desc') return { key, dir: 'asc' };
        return null;
      }
      return { key, dir: 'desc' };
    });
  };

  return (
    <section style={{ marginBottom: 40 }}>
      <SectionHeader number={9} title="Audit Matrix" />

      {/* Controls */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Search */}
        <input
          type="text"
          placeholder="Search charts…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: '6px 12px',
            fontSize: 13,
            fontFamily: ds.fontCode,
            border: `1px solid ${ds.border}`,
            borderRadius: 6,
            background: ds.surface,
            color: ds.text,
            outline: 'none',
            width: 200,
          }}
        />
        {/* Group toggles */}
        {metricGroups.map(g => {
          const active = !hiddenGroups.has(g.group);
          const color = GROUP_COLORS[g.group] ?? ds.textMuted;
          return (
            <button
              key={g.group}
              onClick={() => toggleGroup(g.group)}
              style={{
                padding: '4px 10px',
                fontSize: 11,
                fontWeight: 600,
                fontFamily: ds.fontCode,
                border: `1px solid ${active ? color : ds.border}`,
                borderRadius: 4,
                background: active ? color + '14' : 'transparent',
                color: active ? color : ds.textDim,
                cursor: 'pointer',
                letterSpacing: '0.02em',
              }}
            >
              {g.group.split('(')[0].trim()} ({g.keys.length})
            </button>
          );
        })}
        <span style={{ fontSize: 12, color: ds.textDim, marginLeft: 'auto' }}>
          {filtered.length} of {audit.length} charts &middot; {visibleRuleIds.length} of {allRuleIds.length} rules
        </span>
      </div>

      {/* Smart column toggles */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        {[
          { label: 'Hide superseded', active: hideSuperseded, toggle: () => setHideSuperseded(p => !p), count: [...supersededRules].filter(id => allRuleIds.includes(id)).length },
          { label: 'Hide 100% pass', active: hideFullPass, toggle: () => setHideFullPass(p => !p), count: allRuleIds.filter(id => (columnTotals[id] ?? 0) >= audit.length).length },
          { label: 'Errors only', active: errorsOnly, toggle: () => setErrorsOnly(p => !p), count: allRuleIds.filter(id => rulesMeta[id]?.severity === 'warn').length },
        ].map(t => (
          <button
            key={t.label}
            onClick={t.toggle}
            style={{
              padding: '4px 10px',
              fontSize: 11,
              fontWeight: 500,
              fontFamily: ds.fontCode,
              border: `1px solid ${t.active ? ds.accent + '40' : ds.border}`,
              borderRadius: 4,
              background: t.active ? ds.accentMuted : 'transparent',
              color: t.active ? ds.accent : ds.textDim,
              cursor: 'pointer',
            }}
          >
            {t.label}
            <span style={{
              fontSize: 9, fontWeight: 700,
              padding: '0 4px', marginLeft: 4,
              borderRadius: 3,
              background: t.active ? ds.accent + '20' : ds.codeBg,
              color: t.active ? ds.accent : ds.textDim,
            }}>
              {t.active ? `−${t.count}` : t.count}
            </span>
          </button>
        ))}
      </div>

      {/* Table container */}
      <div style={{
        ...cardStyle(false),
        padding: 0,
        overflow: 'auto',
        cursor: 'default',
        maxHeight: 700,
      }}>
        <table style={{
          borderCollapse: 'collapse',
          width: 'max-content',
          minWidth: '100%',
          fontSize: 12,
          fontFamily: ds.fontCode,
        }}>
          <thead>
            {/* Group header row */}
            <tr style={{ background: ds.codeBg }}>
              <th style={{
                position: 'sticky', left: 0, top: 0, zIndex: 3,
                background: ds.codeBg,
                padding: '6px 12px',
                borderBottom: `1px solid ${ds.border}`,
                borderRight: `2px solid ${ds.border}`,
                textAlign: 'left',
                fontSize: 10,
                color: ds.textDim,
                fontWeight: 600,
                letterSpacing: '0.06em',
                textTransform: 'uppercase' as const,
                minWidth: 160,
              }}>
                Chart
              </th>
              <th
                onClick={() => handleSort('_score')}
                style={{
                  position: 'sticky', top: 0, zIndex: 2,
                  background: ds.codeBg,
                  padding: '6px 8px',
                  borderBottom: `1px solid ${ds.border}`,
                  borderRight: `1px solid ${ds.border}`,
                  textAlign: 'center',
                  fontSize: 10,
                  color: ds.textDim,
                  fontWeight: 600,
                  cursor: 'pointer',
                  minWidth: 44,
                }}
              >
                Score {sort?.key === '_score' ? (sort.dir === 'desc' ? '↓' : '↑') : ''}
              </th>
              {metricGroups.filter(g => !hiddenGroups.has(g.group)).map(g => {
                const visibleInGroup = g.keys.filter(k => visibleRuleIds.includes(k));
                if (visibleInGroup.length === 0) return null;
                return (
                  <th
                    key={g.group}
                    colSpan={visibleInGroup.length}
                    style={{
                      position: 'sticky', top: 0, zIndex: 2,
                      background: ds.codeBg,
                      padding: '6px 8px',
                      borderBottom: `1px solid ${ds.border}`,
                      borderRight: `2px solid ${ds.border}`,
                      textAlign: 'center',
                      fontSize: 10,
                      color: GROUP_COLORS[g.group] ?? ds.textDim,
                      fontWeight: 700,
                      letterSpacing: '0.04em',
                      textTransform: 'uppercase' as const,
                    }}
                  >
                    {g.group.split('(')[0].trim()}
                  </th>
                );
              })}
            </tr>
            {/* Rule ID labels row */}
            <tr style={{ background: ds.surface }}>
              <th style={{
                position: 'sticky', left: 0, top: 30, zIndex: 3,
                background: ds.surface,
                padding: '4px 12px',
                borderBottom: `2px solid ${ds.border}`,
                borderRight: `2px solid ${ds.border}`,
              }} />
              <th style={{
                position: 'sticky', top: 30, zIndex: 2,
                background: ds.surface,
                padding: '4px 8px',
                borderBottom: `2px solid ${ds.border}`,
                borderRight: `1px solid ${ds.border}`,
                fontSize: 10,
                color: ds.textDim,
                textAlign: 'center',
              }}>
                /{allRuleIds.length}
              </th>
              {visibleRuleIds.map(ruleId => {
                const rule = rulesMeta[ruleId];
                const isSuperseded = supersededRules.has(ruleId);
                const isGroupLast = metricGroups.some(g =>
                  !hiddenGroups.has(g.group) && g.keys.filter(k => visibleRuleIds.includes(k)).at(-1) === ruleId
                );
                return (
                  <th
                    key={ruleId}
                    onClick={() => handleSort(ruleId)}
                    title={`${ruleId}: ${rule?.title ?? ruleId}${rule?.severity === 'warn' ? ' (WARN)' : ' (ERROR)'}${isSuperseded ? ' [superseded]' : ''}`}
                    style={{
                      position: 'sticky', top: 30, zIndex: 2,
                      background: isSuperseded ? '#f9fafb' : ds.surface,
                      padding: '4px 6px',
                      borderBottom: `2px solid ${ds.border}`,
                      borderRight: isGroupLast ? `2px solid ${ds.border}` : `1px solid ${ds.codeBorder}`,
                      fontSize: 9,
                      color: isSuperseded ? ds.textDim : (rule?.severity === 'error' ? ds.textMuted : '#b45309'),
                      fontWeight: 600,
                      textAlign: 'center',
                      cursor: 'pointer',
                      maxWidth: 70,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap' as const,
                      writingMode: 'vertical-lr' as const,
                      height: 80,
                      verticalAlign: 'bottom',
                    }}
                  >
                    {ruleId}
                    {sort?.key === ruleId ? (sort.dir === 'desc' ? ' ↓' : ' ↑') : ''}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {/* Summary row */}
            <tr style={{ background: '#f0fdf4' }}>
              <td style={{
                position: 'sticky', left: 0, zIndex: 1,
                background: '#f0fdf4',
                padding: '6px 12px',
                borderBottom: `2px solid ${ds.border}`,
                borderRight: `2px solid ${ds.border}`,
                fontWeight: 700,
                color: '#16a34a',
                fontSize: 11,
              }}>
                TOTALS
              </td>
              <td style={{
                padding: '6px 8px',
                borderBottom: `2px solid ${ds.border}`,
                borderRight: `1px solid ${ds.border}`,
                textAlign: 'center',
                fontWeight: 700,
                color: '#16a34a',
                fontSize: 11,
              }}>
                —
              </td>
              {visibleRuleIds.map(ruleId => {
                const total = columnTotals[ruleId] ?? 0;
                const pct = Math.round((total / audit.length) * 100);
                const isGroupLast = metricGroups.some(g =>
                  !hiddenGroups.has(g.group) && g.keys.filter(k => visibleRuleIds.includes(k)).at(-1) === ruleId
                );
                return (
                  <td key={ruleId} style={{
                    padding: '4px 6px',
                    borderBottom: `2px solid ${ds.border}`,
                    borderRight: isGroupLast ? `2px solid ${ds.border}` : `1px solid ${ds.codeBorder}`,
                    textAlign: 'center',
                    fontSize: 10,
                    fontWeight: 600,
                    color: pct === 100 ? '#16a34a' : pct >= 80 ? '#014d64' : pct >= 50 ? '#b45309' : '#dc2626',
                  }}>
                    {total}
                  </td>
                );
              })}
            </tr>
            {/* Data rows */}
            {filtered.map((row, ri) => {
              const score = row.score;
              const maxScore = row.maxScore;
              const scorePct = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
              return (
                <tr
                  key={row.folder}
                  style={{
                    background: ri % 2 === 0 ? ds.surface : ds.codeBg,
                  }}
                >
                  <td style={{
                    position: 'sticky', left: 0, zIndex: 1,
                    background: ri % 2 === 0 ? ds.surface : ds.codeBg,
                    padding: '5px 12px',
                    borderBottom: `1px solid ${ds.codeBorder}`,
                    borderRight: `2px solid ${ds.border}`,
                    fontWeight: 500,
                    color: ds.text,
                    fontSize: 11,
                    whiteSpace: 'nowrap' as const,
                  }}>
                    {row.folder}
                  </td>
                  <td style={{
                    padding: '5px 8px',
                    borderBottom: `1px solid ${ds.codeBorder}`,
                    borderRight: `1px solid ${ds.border}`,
                    textAlign: 'center',
                    fontSize: 11,
                    fontWeight: 600,
                    color: scorePct >= 80 ? '#16a34a' : scorePct >= 50 ? '#b45309' : '#dc2626',
                  }}>
                    {score}/{maxScore}
                  </td>
                  {visibleRuleIds.map(ruleId => {
                    const entry = row._results?.[ruleId];
                    const status = entry?.status ?? (row[ruleId] === true ? 'PASS' : 'FAIL');
                    const isGroupLast = metricGroups.some(g =>
                      !hiddenGroups.has(g.group) && g.keys.filter(k => visibleRuleIds.includes(k)).at(-1) === ruleId
                    );
                    const isSuperseded = supersededRules.has(ruleId);
                    return (
                      <td key={ruleId} title={entry?.detail || ''} style={{
                        padding: '3px 6px',
                        borderBottom: `1px solid ${ds.codeBorder}`,
                        borderRight: isGroupLast ? `2px solid ${ds.border}` : `1px solid ${ds.codeBorder}`,
                        textAlign: 'center',
                        background: isSuperseded ? '#f9fafb' : undefined,
                      }}>
                        <StatusDot status={status} />
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
