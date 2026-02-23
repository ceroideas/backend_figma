import React, { useState, useEffect, useMemo } from 'react';
import { ds } from '../docs.styles';

type ChartAuditRow = import('../coverageScanner').ChartAuditRow;
type AuditMetricGroup = import('../coverageScanner').AuditMetricGroup;
type RuleMeta = import('../coverageScanner').RuleMeta;
type ChartResultEntry = import('../coverageScanner').ChartResultEntry;

const GROUP_COLORS: Record<string, string> = {
  'Data file (.data.ts)': '#3a9a6e',
  'Styles file (.styles.ts)': '#d4a340',
  'Motion file (.motion.ts)': '#76c0c1',
  'Component file (.tsx)': '#4a93b6',
  'Meta file (.meta.ts)': '#b85e80',
};

interface Props {
  selectedChart: string | null;
  onSelectChart: (folder: string | null) => void;
}

export function ComponentAuditSection({ selectedChart, onSelectChart }: Props) {
  const [audit, setAudit] = useState<ChartAuditRow[]>([]);
  const [metricGroups, setMetricGroups] = useState<AuditMetricGroup[]>([]);
  const [rulesMeta, setRulesMeta] = useState<Record<string, RuleMeta>>({});
  const [supersededRules, setSupersededRules] = useState<Set<string>>(new Set());

  useEffect(() => {
    import('../coverageScanner')
      .then((m) => {
        setAudit(m.CHART_AUDIT);
        setMetricGroups(m.AUDIT_METRIC_GROUPS);
        setRulesMeta(m.RULES_META);
        setSupersededRules(m.SUPERSEDED_RULES);
      })
      .catch(() => {});
  }, []);

  const row = useMemo(() => {
    if (!selectedChart || !audit.length) return null;
    return audit.find(r => r.folder === selectedChart) ?? null;
  }, [audit, selectedChart]);

  const score = row?.score ?? 0;
  const maxScore = row?.maxScore ?? 0;
  const scorePct = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;

  if (!audit.length) return null;

  return (
    <div style={{ marginTop: 16 }}>
      {/* Chart selector */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <label style={{ fontSize: 12, fontWeight: 600, color: ds.textDim, textTransform: 'uppercase' as const, letterSpacing: '0.06em' }}>
          Audit report for:
        </label>
        <select
          value={selectedChart ?? ''}
          onChange={(e) => onSelectChart(e.target.value || null)}
          style={{
            padding: '5px 10px',
            fontSize: 13,
            fontFamily: ds.fontCode,
            border: `1px solid ${ds.border}`,
            borderRadius: 6,
            background: ds.surface,
            color: ds.text,
            cursor: 'pointer',
          }}
        >
          <option value="">Select a chart…</option>
          {audit.map(r => (
            <option key={r.folder} value={r.folder}>{r.folder}</option>
          ))}
        </select>
      </div>

      {!row && (
        <p style={{ fontSize: 13, color: ds.textDim }}>Select a chart above to view its audit report card.</p>
      )}

      {row && (
        <div style={{
          background: ds.surface,
          border: `1px solid ${ds.border}`,
          borderRadius: ds.cardRadius,
          padding: '20px 24px',
        }}>
          {/* Header with score */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
            {/* Score ring */}
            <div style={{ position: 'relative', width: 56, height: 56, flexShrink: 0 }}>
              <svg width={56} height={56} viewBox="0 0 56 56">
                <circle cx={28} cy={28} r={24} fill="none" stroke="#e8e8ec" strokeWidth={4} />
                <circle
                  cx={28} cy={28} r={24} fill="none"
                  stroke={scorePct >= 80 ? '#16a34a' : scorePct >= 50 ? '#b45309' : '#dc2626'}
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeDasharray={`${(scorePct / 100) * 150.8} 150.8`}
                  transform="rotate(-90 28 28)"
                />
              </svg>
              <span style={{
                position: 'absolute', inset: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 700, fontFamily: ds.fontCode,
                color: scorePct >= 80 ? '#16a34a' : scorePct >= 50 ? '#b45309' : '#dc2626',
              }}>
                {scorePct}%
              </span>
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 600, color: ds.text }}>
                {row.folder}
              </div>
              <div style={{ fontSize: 13, color: ds.textMuted, fontFamily: ds.fontCode }}>
                Score: {score}/{maxScore}
              </div>
            </div>
          </div>

          {/* Metric groups — now keyed by rule IDs */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {metricGroups.map(g => {
              const groupScore = g.keys.filter(k => row[k] === true).length;
              const groupColor = GROUP_COLORS[g.group] ?? ds.textMuted;
              return (
                <div key={g.group}>
                  <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    marginBottom: 8,
                  }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: groupColor }}>
                      {g.group}
                    </span>
                    <span style={{
                      fontSize: 12, fontFamily: ds.fontCode, fontWeight: 600,
                      color: groupScore === g.keys.length
                        ? '#16a34a'
                        : groupScore > 0
                          ? '#b45309'
                          : '#dc2626',
                    }}>
                      {groupScore}/{g.keys.length}
                      {groupScore === g.keys.length ? ' \u2713' : ' \u26A0'}
                    </span>
                  </div>
                  <div style={{
                    background: ds.codeBg,
                    border: `1px solid ${ds.codeBorder}`,
                    borderRadius: ds.codeRadius,
                    padding: '8px 14px',
                    display: 'flex', flexDirection: 'column', gap: 4,
                  }}>
                    {g.keys.map(ruleId => {
                      const rule = rulesMeta[ruleId];
                      const entry: ChartResultEntry | undefined = row._results?.[ruleId];
                      const passed = row[ruleId] === true;
                      const isSuperseded = supersededRules.has(ruleId);
                      const viaDetail = entry?.detail && entry.detail.startsWith('via ') ? entry.detail : null;

                      const icon = passed ? '\u2705' : entry?.status === 'SKIP' ? '\u2B1C' : '\u274C';
                      const label = rule?.title ?? ruleId;
                      const severityBadge = rule?.severity === 'error' ? 'ERR' : 'WARN';
                      const severityColor = rule?.severity === 'error' ? '#dc2626' : '#b45309';

                      // Explanation from rule metadata
                      let explanation = '';
                      if (passed && viaDetail) {
                        explanation = `PASS ${viaDetail}`;
                      } else if (passed) {
                        explanation = rule?.description ?? 'Present';
                      } else if (entry?.status === 'SKIP') {
                        explanation = entry.detail || 'File missing';
                      } else {
                        explanation = rule?.fix ?? 'Not present';
                      }

                      return (
                        <div key={ruleId} style={{
                          display: 'flex', alignItems: 'flex-start', gap: 8,
                          padding: '4px 0',
                          borderBottom: `1px solid ${ds.codeBorder}`,
                          opacity: isSuperseded && passed && viaDetail ? 0.7 : 1,
                        }}>
                          <span style={{ fontSize: 13, lineHeight: '20px', flexShrink: 0 }}>{icon}</span>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span style={{
                                fontSize: 10, fontWeight: 700, fontFamily: ds.fontCode,
                                color: severityColor,
                                padding: '0 4px', borderRadius: 3,
                                background: severityColor + '14',
                              }}>
                                {ruleId}
                              </span>
                              <span style={{
                                fontSize: 9, fontWeight: 600, fontFamily: ds.fontCode,
                                color: severityColor,
                              }}>
                                {severityBadge}
                              </span>
                              <span style={{ fontSize: 12, fontWeight: 500, color: ds.text }}>
                                {label}
                              </span>
                              {isSuperseded && viaDetail && (
                                <span style={{
                                  fontSize: 9, fontWeight: 600, color: ds.textDim,
                                  background: ds.codeBg, padding: '0 4px', borderRadius: 3,
                                  border: `1px solid ${ds.codeBorder}`,
                                }}>
                                  {viaDetail}
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: 11, color: ds.textDim, fontFamily: ds.fontCode, marginTop: 2 }}>
                              {explanation}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
