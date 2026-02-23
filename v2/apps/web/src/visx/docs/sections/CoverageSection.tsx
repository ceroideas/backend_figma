import React, { useState, useRef, useEffect } from 'react';
import { ChevronIcon, SectionHeader } from '../shared';
import { ds, cardStyle, badgeStyle, expandPanelStyle } from '../docs.styles';
import type { AuditData } from '../AuditPage';

type CoverageGroup = import('../coverageScanner').CoverageGroup;
type ChartAuditRow = import('../coverageScanner').ChartAuditRow;

const DRILL_DOWN_INITIAL_LIMIT = 10;

/** Inline component: list of charts failing a rule */
function MissingChartsList({ audit, ruleId }: { audit: ChartAuditRow[]; ruleId: string }) {
  const [showAll, setShowAll] = useState(false);
  const missing = audit.filter(r => r[ruleId] !== true).map(r => r.folder);
  if (missing.length === 0) return null;

  const displayed = showAll ? missing : missing.slice(0, DRILL_DOWN_INITIAL_LIMIT);
  const remaining = missing.length - DRILL_DOWN_INITIAL_LIMIT;

  return (
    <div style={{
      marginTop: 10,
      padding: '10px 14px',
      background: ds.surface,
      border: `1px solid ${ds.border}`,
      borderRadius: ds.codeRadius,
    }}>
      <div style={{
        fontSize: 11, fontWeight: 600, color: ds.textDim,
        textTransform: 'uppercase' as const, letterSpacing: '0.05em',
        marginBottom: 6,
      }}>
        Failing in {missing.length} chart{missing.length !== 1 ? 's' : ''}:
      </div>
      <div style={{
        fontSize: 12, color: ds.textMuted, fontFamily: ds.fontCode,
        lineHeight: 1.7,
      }}>
        {displayed.map((name) => (
          <span key={name}>
            <span style={{
              display: 'inline-block',
              padding: '1px 6px',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: 4,
              marginRight: 4,
              marginBottom: 3,
              fontSize: 11,
              color: '#991b1b',
            }}>
              {name}
            </span>
          </span>
        ))}
        {!showAll && remaining > 0 && (
          <button
            onClick={(e) => { e.stopPropagation(); setShowAll(true); }}
            style={{
              display: 'inline-block',
              padding: '1px 8px',
              background: ds.accentMuted,
              border: `1px solid ${ds.border}`,
              borderRadius: 4,
              fontSize: 11,
              color: ds.accent,
              cursor: 'pointer',
              fontFamily: ds.fontCode,
              fontWeight: 600,
            }}
          >
            +{remaining} more
          </button>
        )}
        {showAll && missing.length > DRILL_DOWN_INITIAL_LIMIT && (
          <button
            onClick={(e) => { e.stopPropagation(); setShowAll(false); }}
            style={{
              display: 'inline-block',
              padding: '1px 8px',
              background: ds.surfaceActive,
              border: `1px solid ${ds.border}`,
              borderRadius: 4,
              fontSize: 11,
              color: ds.textMuted,
              cursor: 'pointer',
              fontFamily: ds.fontCode,
            }}
          >
            Show less
          </button>
        )}
      </div>
    </div>
  );
}

export function CoverageSection({ data }: { data: AuditData }) {
  const DYNAMIC_COVERAGE_GROUPS = data.coverageGroups;
  const TOTAL_CHARTS = data.totalCharts;
  const chartAudit = data.chartAudit;
  const supersededRules = data.supersededRules;
  const supersessionMap = data.supersessionMap;

  const sectionRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold: 0.1 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Find which rules supersede this one (reverse lookup)
  const supersededByLookup = new Map<string, string>();
  for (const [superseder, supersedees] of Object.entries(supersessionMap)) {
    for (const id of supersedees) {
      supersededByLookup.set(id, superseder);
    }
  }

  // Compute aggregate stats
  const allItems = DYNAMIC_COVERAGE_GROUPS.flatMap(g => g.items);
  const totalFeatures = allItems.reduce((a, i) => a + i.current, 0);
  const totalPossible = allItems.reduce((a, i) => a + i.total, 0);
  const overallPct = Math.round((totalFeatures / totalPossible) * 100);
  const fullCoverage = allItems.filter(i => i.current === i.total).length;
  const partialCoverage = allItems.filter(i => i.current > 0 && i.current < i.total).length;

  return (
    <section ref={sectionRef} style={{ marginBottom: 40 }}>
      <SectionHeader number={8} title="Coverage Dashboard" />

      {/* Dynamic badge */}
      <div style={{
        marginBottom: 20,
        padding: '8px 14px',
        background: ds.accentMuted,
        borderRadius: ds.pillRadius,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        fontSize: 12,
        color: ds.textMuted,
      }}>
        <span style={{ width: 6, height: 6, borderRadius: 3, background: '#3a9a6e', display: 'inline-block' }} />
        Source of truth: chart_rules.toml — {allItems.length} rules across {DYNAMIC_COVERAGE_GROUPS.length} file types
      </div>

      {/* Summary stats row */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: 12, marginBottom: 24,
      }}>
        {[
          { label: 'Overall Coverage', value: `${overallPct}%`, sub: `${totalFeatures.toLocaleString()} / ${totalPossible.toLocaleString()} rule-chart checks`, color: '#014d64' },
          { label: 'Total Charts', value: String(TOTAL_CHARTS), sub: 'Discovered via audit_chart.py', color: '#4a93b6' },
          { label: 'Full Coverage', value: `${fullCoverage}`, sub: `of ${allItems.length} rules at 100%`, color: '#3a9a6e' },
          { label: 'In Progress', value: `${partialCoverage}`, sub: 'Partially passing', color: '#d4a340' },
        ].map((stat) => (
          <div key={stat.label} style={{
            ...cardStyle(false), padding: '16px 20px', cursor: 'default',
          }}>
            <div style={{ fontSize: 11, color: ds.textDim, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' as const, marginBottom: 8 }}>
              {stat.label}
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: stat.color, fontFamily: ds.fontCode, lineHeight: 1, marginBottom: 4 }}>
              {stat.value}
            </div>
            <div style={{ fontSize: 12, color: ds.textMuted }}>
              {stat.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Grouped coverage sections */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {DYNAMIC_COVERAGE_GROUPS.map((group) => {
          const groupPct = Math.round(
            (group.items.reduce((a, i) => a + i.current, 0) /
              group.items.reduce((a, i) => a + i.total, 0)) * 100,
          );
          return (
            <div key={group.title} style={{
              ...cardStyle(false), padding: 0, overflow: 'hidden', cursor: 'default',
            }}>
              {/* Group header */}
              <div style={{
                padding: '16px 24px',
                borderBottom: `1px solid ${ds.border}`,
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: ds.text, marginBottom: 2 }}>
                    {group.title}
                    <span style={{ fontSize: 12, fontWeight: 400, color: ds.textDim, marginLeft: 8 }}>
                      ({group.items.length} rules)
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: ds.textMuted }}>
                    {group.desc}
                  </div>
                </div>
                <span style={{
                  fontFamily: ds.fontCode, fontSize: 13, fontWeight: 600,
                  color: groupPct === 100 ? '#3a9a6e' : groupPct >= 80 ? '#014d64' : '#d4a340',
                }}>
                  {groupPct}%
                </span>
              </div>

              {/* Items */}
              <div style={{ padding: '8px 0' }}>
                {group.items.map((item, idx) => {
                  const pct = Math.round((item.current / item.total) * 100);
                  const rowKey = `${group.title}-${item.ruleId}`;
                  const isExpanded = expandedRow === rowKey;
                  const statusColor = pct === 100 ? '#3a9a6e' : pct >= 80 ? '#014d64' : pct >= 50 ? '#d4a340' : '#c15a50';
                  const statusLabel = pct === 100 ? 'Complete' : pct >= 80 ? 'Near complete' : pct >= 50 ? 'Partial' : pct === 0 ? 'Target' : 'Low';
                  const isSuperseded = supersededRules.has(item.ruleId);
                  const supersedingRule = supersededByLookup.get(item.ruleId);

                  return (
                    <div key={item.ruleId}>
                      <div
                        onClick={() => setExpandedRow(isExpanded ? null : rowKey)}
                        style={{
                          padding: '10px 24px',
                          cursor: 'pointer',
                          background: isExpanded ? ds.surfaceActive : 'transparent',
                          opacity: isSuperseded ? 0.65 : 1,
                          transition: `background ${ds.transition.fast}`,
                        }}
                      >
                        <div style={{
                          display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6,
                        }}>
                          {/* Severity dot */}
                          <div style={{
                            width: 8, height: 8, borderRadius: 4,
                            background: pct === 0 ? ds.textDim : statusColor, flexShrink: 0,
                            border: pct === 0 ? `1.5px solid ${ds.textDim}` : 'none',
                          }} />
                          <span style={{ fontSize: 13, color: ds.text, fontWeight: 500, flex: 1 }}>
                            <span style={{
                              fontFamily: ds.fontCode, fontSize: 11, fontWeight: 600,
                              color: item.severity === 'error' ? '#dc2626' : '#b45309',
                              marginRight: 6,
                            }}>
                              {item.ruleId}
                            </span>
                            {item.label.split(': ').slice(1).join(': ') || item.label}
                            {isSuperseded && supersedingRule && (
                              <span style={{
                                fontSize: 10, fontWeight: 600, color: ds.textDim,
                                background: ds.codeBg, padding: '1px 6px', borderRadius: 3,
                                marginLeft: 6,
                              }}>
                                via {supersedingRule}
                              </span>
                            )}
                          </span>
                          <span style={badgeStyle(pct === 0 ? ds.textDim : statusColor)}>{statusLabel}</span>
                          <span style={{
                            fontFamily: ds.fontCode, fontSize: 12, color: ds.textMuted, minWidth: 70, textAlign: 'right' as const,
                          }}>
                            {item.current}/{item.total}
                          </span>
                          <ChevronIcon open={isExpanded} />
                        </div>

                        {/* Progress bar */}
                        <div style={{
                          height: 4, borderRadius: 2,
                          background: '#e8e8ec',
                          overflow: 'hidden',
                          marginLeft: 20,
                        }}>
                          <div style={{
                            height: '100%', borderRadius: 2,
                            background: item.color,
                            width: visible ? `${pct}%` : '0%',
                            transition: `width 1s cubic-bezier(0.16, 1, 0.3, 1)`,
                            transitionDelay: `${idx * 0.05}s`,
                          }} />
                        </div>
                      </div>

                      {/* Expanded detail */}
                      <div style={expandPanelStyle(isExpanded)}>
                        <div style={{ padding: '4px 24px 16px 44px' }}>
                          <p style={{ fontSize: 13, color: ds.text, lineHeight: 1.6, margin: '0 0 8px' }}>
                            {item.plainDesc}
                          </p>
                          <p style={{
                            fontSize: 12, color: ds.textMuted, lineHeight: 1.55,
                            margin: 0, fontFamily: ds.fontCode,
                            padding: '8px 12px',
                            background: ds.codeBg,
                            border: `1px solid ${ds.codeBorder}`,
                            borderRadius: ds.codeRadius,
                          }}>
                            {item.techDesc}
                          </p>
                          {pct < 100 && chartAudit.length > 0 && (
                            <MissingChartsList audit={chartAudit} ruleId={item.ruleId} />
                          )}
                          {pct < 100 && (
                            <p style={{
                              fontSize: 12, color: ds.textDim, marginTop: 10, marginBottom: 0,
                              fontFamily: ds.fontCode,
                            }}>
                              {item.total - item.current} of {item.total} charts remaining
                            </p>
                          )}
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
    </section>
  );
}
