import React, { useState, useMemo, useRef, useCallback } from 'react';
import { useTheme } from '@core/theme';
import { withAlpha } from '@core/theme/tokens';
import { MultiSelect } from './MultiSelect';
import { useDataset } from './useDbData';
import { ParentSize } from '@visx/responsive';
import { useTooltipInPortal, defaultStyles } from '@visx/tooltip';
import { motion } from 'framer-motion';

// ---------------------------------------------------------------------------
// SectionHeader
// ---------------------------------------------------------------------------

function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const { tokens } = useTheme();
  return (
    <div style={{ marginBottom: 12 }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: tokens.colors.textPrimary, lineHeight: 1.3 }}>{title}</div>
      {subtitle && <div style={{ fontSize: 11, color: tokens.colors.textMuted, marginTop: 2 }}>{subtitle}</div>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Icons
// ---------------------------------------------------------------------------

function IconFilter({ style }: { style?: React.CSSProperties }) {
  return (
    <svg style={style} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  );
}

function IconX({ style }: { style?: React.CSSProperties }) {
  return (
    <svg style={style} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function IconChevronDown({ style }: { style?: React.CSSProperties }) {
  return (
    <svg style={style} width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface FunnelStage {
  stage: string;
  dealCount: number;
  totalVentas: number;
  avgProbability: number;
  weightedVentas: number;
  deals: FunnelDeal[];
}

interface FunnelDeal {
  dealId: string;
  dealName: string;
  stage: string;
  accountId: string;
  accountName: string;
  kamOwner: string;
  salesOwner: string;
  ventas: number;
  probability: number;
  weightedVentas: number;
  closingDate: string;
  country: string;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const FUNNEL_ORDER = ['Discovery', 'Proposal', 'Negotiation', 'Closed Won'];
const LOST_STAGES = ['Lost', 'Closed Lost'];

// ---------------------------------------------------------------------------
// Format helpers
// ---------------------------------------------------------------------------

function formatEuro(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCompact(value: number): string {
  if (Math.abs(value) >= 1_000_000) return `\u20AC${(value / 1_000_000).toFixed(1)}M`;
  if (Math.abs(value) >= 1_000) return `\u20AC${(value / 1_000).toFixed(0)}K`;
  return formatEuro(value);
}

// ---------------------------------------------------------------------------
// Trapezoid path builder
// ---------------------------------------------------------------------------

function trapezoidPath(
  cx: number,
  y: number,
  topWidth: number,
  bottomWidth: number,
  height: number,
): string {
  const tl = cx - topWidth / 2;
  const tr = cx + topWidth / 2;
  const bl = cx - bottomWidth / 2;
  const br = cx + bottomWidth / 2;
  return `M${tl},${y} L${tr},${y} L${br},${y + height} L${bl},${y + height} Z`;
}

// ---------------------------------------------------------------------------
// FunnelChart (inline visx)
// ---------------------------------------------------------------------------

function FunnelChart({
  stages,
  onStageClick,
  selectedStage,
}: {
  stages: FunnelStage[];
  onStageClick: (stage: string) => void;
  selectedStage: string | null;
}) {
  const { tokens } = useTheme();

  const STAGE_COLORS: Record<string, string> = {
    Discovery: tokens.colors.series.blue,
    Proposal: tokens.colors.series.teal,
    Negotiation: tokens.colors.series.cyan,
    'Closed Won': tokens.colors.series.emerald,
  };

  const { containerRef, TooltipInPortal } = useTooltipInPortal({
    detectBounds: true,
    scroll: true,
  });

  const containerElRef = useRef<HTMLDivElement | null>(null);
  const setContainerRef = useCallback(
    (el: HTMLDivElement | null) => {
      containerElRef.current = el;
      containerRef(el);
    },
    [containerRef],
  );

  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    stage: FunnelStage;
  } | null>(null);

  if (stages.length === 0) return null;

  return (
    <div ref={setContainerRef}>
      <ParentSize debounceTime={100}>
        {({ width }) => {
          if (width <= 0) return null;

          const barHeight = 52;
          const gap = 28;
          const startY = 20;
          const height = startY + stages.length * barHeight + (stages.length - 1) * gap + 20;
          const maxWidth = Math.min(width - 40, 600);
          const cx = width / 2;

          const maxCount = Math.max(...stages.map(s => s.dealCount), 1);
          const minFraction = 0.35;

          const stageWidths = stages.map(s => {
            const fraction = minFraction + (1 - minFraction) * (s.dealCount / maxCount);
            return maxWidth * fraction;
          });

          return (
            <svg width={width} height={height} style={{ overflow: 'visible' }}>
              {stages.map((stage, i) => {
                const y = startY + i * (barHeight + gap);
                const topW = i === 0 ? maxWidth : stageWidths[i - 1];
                const bottomW = stageWidths[i];
                const color = STAGE_COLORS[stage.stage] ?? tokens.colors.series.blue;
                const isSelected = selectedStage === stage.stage;

                const convRate =
                  i > 0 && stages[i - 1].dealCount > 0
                    ? ((stage.dealCount / stages[i - 1].dealCount) * 100).toFixed(0)
                    : null;

                return (
                  <g key={stage.stage}>
                    {convRate && (
                      <text
                        x={cx}
                        y={y - gap / 2 + 2}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        style={{
                          fontSize: 10,
                          fontWeight: 600,
                          fontFamily: tokens.fonts.ui,
                          fill: tokens.colors.textMuted,
                        }}
                      >
                        {'\u2193'} {convRate}%
                      </text>
                    )}

                    <motion.path
                      d={trapezoidPath(cx, y, topW, bottomW, barHeight)}
                      fill={isSelected ? color : withAlpha(color, 0.85)}
                      stroke={isSelected ? color : 'none'}
                      strokeWidth={isSelected ? 2 : 0}
                      style={{ cursor: 'pointer' }}
                      initial={{ opacity: 0, scaleY: 0 }}
                      animate={{ opacity: 1, scaleY: 1 }}
                      transition={{
                        duration: 0.4,
                        delay: i * 0.1,
                        ease: [0.25, 0.1, 0.25, 1],
                      }}
                      onClick={() => onStageClick(stage.stage)}
                      onMouseMove={(e: React.MouseEvent) => {
                        const rect = containerElRef.current?.getBoundingClientRect();
                        if (rect) {
                          setTooltip({
                            x: e.clientX - rect.left,
                            y: e.clientY - rect.top,
                            stage,
                          });
                        }
                      }}
                      onMouseLeave={() => setTooltip(null)}
                    />

                    <text
                      x={cx}
                      y={y + barHeight / 2 - 8}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        fill: '#ffffff',
                        fontFamily: tokens.fonts.ui,
                        pointerEvents: 'none',
                      }}
                    >
                      {stage.stage}
                    </text>
                    <text
                      x={cx}
                      y={y + barHeight / 2 + 8}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      style={{
                        fontSize: 10,
                        fontWeight: 500,
                        fill: withAlpha('#ffffff', 0.85),
                        fontFamily: tokens.fonts.ui,
                        fontVariantNumeric: 'tabular-nums',
                        pointerEvents: 'none',
                      }}
                    >
                      {stage.dealCount} deals {'\u00B7'} {formatCompact(stage.totalVentas)}
                    </text>
                  </g>
                );
              })}
            </svg>
          );
        }}
      </ParentSize>

      {tooltip && (
        <TooltipInPortal
          left={tooltip.x}
          top={tooltip.y}
          style={{
            ...defaultStyles,
            background: tokens.colors.surface,
            border: `1px solid ${tokens.colors.border}`,
            borderRadius: 0,
            boxShadow: tokens.shadows.tooltip,
            padding: '8px 12px',
            fontFamily: tokens.fonts.ui,
            fontSize: 11,
            color: tokens.colors.textPrimary,
            pointerEvents: 'none',
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 4 }}>{tooltip.stage.stage}</div>
          <div>{tooltip.stage.dealCount} deals</div>
          <div>Total: {formatEuro(tooltip.stage.totalVentas)}</div>
          <div>Weighted: {formatEuro(tooltip.stage.weightedVentas)}</div>
          <div>Avg Probability: {tooltip.stage.avgProbability.toFixed(0)}%</div>
        </TooltipInPortal>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// DealsFunnelSection
// ---------------------------------------------------------------------------

export function DealsFunnelSection({
  onViewPlan,
}: {
  onViewPlan?: (accountId: string) => void;
}) {
  const { tokens } = useTheme();
  const { accounts, loading, error } = useDataset();

  const [filterKam, setFilterKam] = useState<string[]>([]);
  const [filterCountry, setFilterCountry] = useState<string[]>([]);
  const [selectedStage, setSelectedStage] = useState<string | null>(null);
  const [sortField, setSortField] = useState<string>('ventas');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const numStyle: React.CSSProperties = {
    fontFamily: tokens.fonts.ui,
    fontVariantNumeric: 'tabular-nums',
  };

  // Flatten deals from all accounts, enriching with account info
  const allDeals = useMemo<FunnelDeal[]>(() => {
    const result: FunnelDeal[] = [];
    for (const acct of accounts) {
      for (const deal of acct.deals) {
        result.push({
          dealId: deal.dealId,
          dealName: deal.dealName,
          stage: deal.stage,
          accountId: acct.accountId,
          accountName: acct.accountName,
          kamOwner: acct.kamOwner,
          salesOwner: deal.salesOwner ?? acct.kamOwner,
          ventas: deal.ventas,
          probability: deal.probability,
          weightedVentas: deal.ventas * (Math.min(deal.probability, 100) / 100),
          closingDate: deal.closingDate ?? '',
          country: acct.country,
        });
      }
    }
    return result;
  }, [accounts]);

  // Filter options
  const filterOptions = useMemo(
    () => ({
      kams: [...new Set(accounts.map(a => a.kamOwner))].sort(),
      countries: [...new Set(accounts.map(a => a.country))].sort(),
    }),
    [accounts],
  );

  // Apply KAM / Country filters
  const filteredDeals = useMemo(() => {
    let deals = allDeals;
    if (filterKam.length > 0) deals = deals.filter(d => filterKam.includes(d.kamOwner));
    if (filterCountry.length > 0) deals = deals.filter(d => filterCountry.includes(d.country));
    return deals;
  }, [allDeals, filterKam, filterCountry]);

  // Build funnel stages
  const { funnelStages, lostDeals } = useMemo(() => {
    const stageMap = new Map<string, FunnelDeal[]>();
    for (const stage of FUNNEL_ORDER) stageMap.set(stage, []);
    const lost: FunnelDeal[] = [];

    for (const deal of filteredDeals) {
      if (LOST_STAGES.includes(deal.stage)) {
        lost.push(deal);
      } else if (stageMap.has(deal.stage)) {
        stageMap.get(deal.stage)!.push(deal);
      }
      // Deals in other stages (e.g. "Renewed") are excluded from the funnel
    }

    const stages: FunnelStage[] = FUNNEL_ORDER.map(name => {
      const deals = stageMap.get(name) ?? [];
      const totalVentas = deals.reduce((s, d) => s + d.ventas, 0);
      const weightedVentas = deals.reduce((s, d) => s + d.weightedVentas, 0);
      const avgProb = deals.length > 0 ? deals.reduce((s, d) => s + d.probability, 0) / deals.length : 0;
      return {
        stage: name,
        dealCount: deals.length,
        totalVentas,
        avgProbability: avgProb,
        weightedVentas,
        deals,
      };
    });

    return { funnelStages: stages, lostDeals: lost };
  }, [filteredDeals]);

  // KPI computations
  const kpis = useMemo(() => {
    const pipelineDeals = filteredDeals.filter(d => !LOST_STAGES.includes(d.stage));
    const totalPipeline = pipelineDeals.reduce((s, d) => s + d.ventas, 0);
    const weightedPipeline = pipelineDeals.reduce((s, d) => s + d.weightedVentas, 0);
    const closedWon = funnelStages.find(s => s.stage === 'Closed Won');
    const totalDeals = filteredDeals.length;
    const wonCount = closedWon?.dealCount ?? 0;
    const winRate = totalDeals > 0 ? (wonCount / totalDeals) * 100 : 0;
    const avgDealSize = pipelineDeals.length > 0 ? totalPipeline / pipelineDeals.length : 0;

    return { totalPipeline, weightedPipeline, winRate, avgDealSize };
  }, [filteredDeals, funnelStages]);

  // Drill-down rows
  const drillDownDeals = useMemo(() => {
    if (!selectedStage) return [];
    const stage = funnelStages.find(s => s.stage === selectedStage);
    if (!stage) return [];

    const sorted = [...stage.deals];
    sorted.sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1;
      if (sortField === 'dealName') return mul * a.dealName.localeCompare(b.dealName);
      if (sortField === 'accountName') return mul * a.accountName.localeCompare(b.accountName);
      if (sortField === 'kamOwner') return mul * a.kamOwner.localeCompare(b.kamOwner);
      if (sortField === 'probability') return mul * (a.probability - b.probability);
      if (sortField === 'closingDate') return mul * a.closingDate.localeCompare(b.closingDate);
      if (sortField === 'weightedVentas') return mul * (a.weightedVentas - b.weightedVentas);
      return mul * (a.ventas - b.ventas); // default: ventas
    });
    return sorted;
  }, [selectedStage, funnelStages, sortField, sortDir]);

  const handleSort = (field: string) => {
    if (sortField === field) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const handleStageClick = (stage: string) => {
    setSelectedStage(prev => (prev === stage ? null : stage));
    setSortField('ventas');
    setSortDir('desc');
  };

  const SortIcon = ({ field }: { field: string }) =>
    sortField === field ? (
      <IconChevronDown
        style={{
          display: 'inline',
          transform: sortDir === 'asc' ? 'rotate(180deg)' : undefined,
          transition: 'transform 150ms',
        }}
      />
    ) : null;

  const STAGE_COLORS: Record<string, string> = {
    Discovery: tokens.colors.series.blue,
    Proposal: tokens.colors.series.teal,
    Negotiation: tokens.colors.series.cyan,
    'Closed Won': tokens.colors.series.emerald,
  };

  const thStyle: React.CSSProperties = {
    padding: '6px 10px',
    fontSize: 10,
    fontWeight: 600,
    color: tokens.colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    textAlign: 'left',
    borderBottom: `1px solid ${tokens.colors.border}`,
    background: tokens.colors.surfaceAlt,
    position: 'sticky' as const,
    top: 0,
    fontFamily: tokens.fonts.ui,
    cursor: 'pointer',
    userSelect: 'none' as const,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, fontFamily: tokens.fonts.ui }}>
      {loading ? (
        <div style={{ padding: 40, textAlign: 'center', color: tokens.colors.textMuted, fontSize: 12 }}>
          Loading deal data...
        </div>
      ) : error ? (
        <div
          style={{
            padding: 24,
            textAlign: 'center',
            color: tokens.colors.negative,
            fontSize: 12,
            border: `1px solid ${tokens.colors.borderLight}`,
            background: tokens.colors.surface,
          }}
        >
          Failed to load data: {error}
        </div>
      ) : (
        <>
          {/* Filter bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <MultiSelect
              label="KAMs"
              options={filterOptions.kams}
              selected={filterKam}
              onChange={sel => {
                setFilterKam(sel);
                setSelectedStage(null);
              }}
              icon={<IconFilter style={{ color: tokens.colors.textMuted }} />}
            />
            <MultiSelect
              label="Countries"
              options={filterOptions.countries}
              selected={filterCountry}
              onChange={sel => {
                setFilterCountry(sel);
                setSelectedStage(null);
              }}
              icon={<IconFilter style={{ color: tokens.colors.textMuted }} />}
            />
            {(filterKam.length > 0 || filterCountry.length > 0) && (
              <button
                onClick={() => {
                  setFilterKam([]);
                  setFilterCountry([]);
                }}
                style={{
                  fontSize: 10,
                  color: tokens.colors.textSecondary,
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontFamily: tokens.fonts.ui,
                }}
              >
                Clear filters
              </button>
            )}
            <div style={{ flex: 1 }} />
            <span style={{ fontSize: 11, color: tokens.colors.textMuted }}>
              {filteredDeals.length} deals across {new Set(filteredDeals.map(d => d.accountId)).size} accounts
            </span>
          </div>

          {/* KPI cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
            {[
              {
                label: 'Total Pipeline',
                value: formatEuro(kpis.totalPipeline),
                color: tokens.colors.series.blue,
              },
              {
                label: 'Weighted Pipeline',
                value: formatEuro(kpis.weightedPipeline),
                color: tokens.colors.series.teal,
              },
              {
                label: 'Win Rate',
                value: `${kpis.winRate.toFixed(1)}%`,
                color: tokens.colors.positive,
              },
              {
                label: 'Avg Deal Size',
                value: formatEuro(kpis.avgDealSize),
                color: tokens.colors.series.cyan,
              },
            ].map(kpi => (
              <div
                key={kpi.label}
                style={{
                  background: tokens.colors.surface,
                  border: `1px solid ${tokens.colors.borderLight}`,
                  boxShadow: tokens.shadows.card,
                  overflow: 'hidden',
                }}
              >
                <div style={{ height: 4, background: kpi.color, width: '100%' }} />
                <div style={{ padding: '10px 12px' }}>
                  <div
                    style={{
                      fontSize: 9,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      color: tokens.colors.textMuted,
                    }}
                  >
                    {kpi.label}
                  </div>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 700,
                      ...numStyle,
                      color: kpi.color,
                      marginTop: 4,
                    }}
                  >
                    {kpi.value}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Funnel chart card */}
          <div
            style={{
              border: `1px solid ${tokens.colors.borderLight}`,
              background: tokens.colors.surface,
              boxShadow: tokens.shadows.card,
              overflow: 'hidden',
            }}
          >
            <div style={{ height: 4, background: tokens.colors.accent, width: '100%' }} />
            <div style={{ padding: 16 }}>
              <SectionHeader title="Deals Funnel" subtitle="Pipeline progression by stage" />
              <FunnelChart
                stages={funnelStages}
                onStageClick={handleStageClick}
                selectedStage={selectedStage}
              />
            </div>
          </div>

          {/* Drill-down table */}
          {selectedStage && drillDownDeals.length > 0 && (
            <div
              style={{
                border: `1px solid ${tokens.colors.borderLight}`,
                boxShadow: tokens.shadows.card,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: 4,
                  background: STAGE_COLORS[selectedStage] ?? tokens.colors.accent,
                  width: '100%',
                }}
              />
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 16px',
                  background: withAlpha(
                    STAGE_COLORS[selectedStage] ?? tokens.colors.accent,
                    0.06,
                  ),
                }}
              >
                <div style={{ flex: 1 }}>
                  <SectionHeader
                    title={`${selectedStage} Deals`}
                    subtitle="Click a column header to sort"
                  />
                </div>
                <span
                  style={{
                    fontSize: 11,
                    color: tokens.colors.textMuted,
                    marginRight: 12,
                  }}
                >
                  {drillDownDeals.length} deals
                </span>
                <button
                  onClick={() => setSelectedStage(null)}
                  style={{
                    padding: 4,
                    border: 'none',
                    background: 'transparent',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <IconX style={{ color: tokens.colors.textMuted }} />
                </button>
              </div>

              <div style={{ maxHeight: 450, overflow: 'auto' }}>
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontFamily: tokens.fonts.ui,
                  }}
                >
                  <thead>
                    <tr>
                      <th style={thStyle} onClick={() => handleSort('dealName')}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          Deal Name <SortIcon field="dealName" />
                        </span>
                      </th>
                      <th style={thStyle} onClick={() => handleSort('accountName')}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          Account <SortIcon field="accountName" />
                        </span>
                      </th>
                      <th style={thStyle} onClick={() => handleSort('kamOwner')}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          KAM <SortIcon field="kamOwner" />
                        </span>
                      </th>
                      <th
                        style={{ ...thStyle, textAlign: 'right' }}
                        onClick={() => handleSort('ventas')}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          Ventas <SortIcon field="ventas" />
                        </span>
                      </th>
                      <th
                        style={{ ...thStyle, textAlign: 'right' }}
                        onClick={() => handleSort('probability')}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          Prob. <SortIcon field="probability" />
                        </span>
                      </th>
                      <th
                        style={{ ...thStyle, textAlign: 'right' }}
                        onClick={() => handleSort('weightedVentas')}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          Weighted <SortIcon field="weightedVentas" />
                        </span>
                      </th>
                      <th style={thStyle} onClick={() => handleSort('closingDate')}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          Close Date <SortIcon field="closingDate" />
                        </span>
                      </th>
                      {onViewPlan && (
                        <th style={{ ...thStyle, width: 60, textAlign: 'center', cursor: 'default' }}>
                          Plan
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {drillDownDeals.map(deal => (
                      <tr
                        key={deal.dealId}
                        style={{
                          transition: 'background 100ms',
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.background = tokens.colors.surfaceHover;
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.background = '';
                        }}
                      >
                        <td
                          style={{
                            padding: '6px 10px',
                            fontSize: 12,
                            fontWeight: 500,
                            color: tokens.colors.textPrimary,
                            borderBottom: `1px solid ${tokens.colors.borderLight}`,
                          }}
                        >
                          {deal.dealName}
                        </td>
                        <td
                          style={{
                            padding: '6px 10px',
                            fontSize: 11,
                            color: tokens.colors.textSecondary,
                            borderBottom: `1px solid ${tokens.colors.borderLight}`,
                          }}
                        >
                          {deal.accountName}
                        </td>
                        <td
                          style={{
                            padding: '6px 10px',
                            fontSize: 11,
                            color: tokens.colors.textSecondary,
                            borderBottom: `1px solid ${tokens.colors.borderLight}`,
                          }}
                        >
                          {deal.kamOwner}
                        </td>
                        <td
                          style={{
                            padding: '6px 10px',
                            textAlign: 'right',
                            ...numStyle,
                            fontSize: 11,
                            color: tokens.colors.textSecondary,
                            borderBottom: `1px solid ${tokens.colors.borderLight}`,
                          }}
                        >
                          {formatEuro(deal.ventas)}
                        </td>
                        <td
                          style={{
                            padding: '6px 10px',
                            textAlign: 'right',
                            ...numStyle,
                            fontSize: 11,
                            fontWeight: 600,
                            color:
                              deal.probability >= 70
                                ? tokens.colors.positive
                                : deal.probability >= 40
                                  ? tokens.colors.warning
                                  : tokens.colors.negative,
                            borderBottom: `1px solid ${tokens.colors.borderLight}`,
                          }}
                        >
                          {deal.probability}%
                        </td>
                        <td
                          style={{
                            padding: '6px 10px',
                            textAlign: 'right',
                            ...numStyle,
                            fontSize: 11,
                            fontWeight: 600,
                            color: tokens.colors.positive,
                            borderBottom: `1px solid ${tokens.colors.borderLight}`,
                          }}
                        >
                          {formatEuro(deal.weightedVentas)}
                        </td>
                        <td
                          style={{
                            padding: '6px 10px',
                            fontSize: 10,
                            color: tokens.colors.textMuted,
                            borderBottom: `1px solid ${tokens.colors.borderLight}`,
                          }}
                        >
                          {deal.closingDate || '\u2014'}
                        </td>
                        {onViewPlan && (
                          <td
                            style={{
                              padding: '4px 6px',
                              textAlign: 'center',
                              borderBottom: `1px solid ${tokens.colors.borderLight}`,
                            }}
                          >
                            <button
                              onClick={() => onViewPlan(deal.accountId)}
                              style={{
                                padding: '2px 6px',
                                fontSize: 9,
                                fontWeight: 600,
                                border: `1px solid ${tokens.colors.accent}`,
                                background: withAlpha(tokens.colors.accent, 0.06),
                                color: tokens.colors.accent,
                                cursor: 'pointer',
                                fontFamily: tokens.fonts.ui,
                                textTransform: 'uppercase',
                                letterSpacing: '0.03em',
                              }}
                              title="View Account Plan"
                            >
                              View
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr style={{ background: tokens.colors.surfaceAlt }}>
                      <td
                        colSpan={3}
                        style={{
                          padding: '8px 10px',
                          fontWeight: 600,
                          fontSize: 12,
                          color: tokens.colors.textSecondary,
                          borderTop: `1px solid ${tokens.colors.border}`,
                        }}
                      >
                        Total ({drillDownDeals.length} deals)
                      </td>
                      <td
                        style={{
                          padding: '8px 10px',
                          textAlign: 'right',
                          ...numStyle,
                          fontWeight: 600,
                          fontSize: 12,
                          color: tokens.colors.textSecondary,
                          borderTop: `1px solid ${tokens.colors.border}`,
                        }}
                      >
                        {formatEuro(drillDownDeals.reduce((s, d) => s + d.ventas, 0))}
                      </td>
                      <td
                        style={{
                          padding: '8px 10px',
                          borderTop: `1px solid ${tokens.colors.border}`,
                        }}
                      />
                      <td
                        style={{
                          padding: '8px 10px',
                          textAlign: 'right',
                          ...numStyle,
                          fontWeight: 700,
                          fontSize: 13,
                          color: tokens.colors.positive,
                          borderTop: `1px solid ${tokens.colors.border}`,
                        }}
                      >
                        {formatEuro(drillDownDeals.reduce((s, d) => s + d.weightedVentas, 0))}
                      </td>
                      <td
                        colSpan={onViewPlan ? 2 : 1}
                        style={{
                          borderTop: `1px solid ${tokens.colors.border}`,
                        }}
                      />
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}

          {/* Lost deals summary */}
          {lostDeals.length > 0 && (
            <div
              style={{
                border: `1px solid ${tokens.colors.borderLight}`,
                background: tokens.colors.surface,
                boxShadow: tokens.shadows.card,
                overflow: 'hidden',
              }}
            >
              <div style={{ height: 4, background: tokens.colors.negative, width: '100%' }} />
              <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 16 }}>
                <div>
                  <div
                    style={{
                      fontSize: 9,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      color: tokens.colors.negative,
                      marginBottom: 2,
                    }}
                  >
                    Lost / Closed Lost
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: tokens.colors.textMuted,
                    }}
                  >
                    {lostDeals.length} deal{lostDeals.length !== 1 ? 's' : ''}
                  </div>
                </div>
                <div style={{ flex: 1 }} />
                <div style={{ textAlign: 'right' }}>
                  <div
                    style={{
                      fontSize: 9,
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      color: tokens.colors.textMuted,
                      marginBottom: 2,
                    }}
                  >
                    Total Lost Ventas
                  </div>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 700,
                      ...numStyle,
                      color: tokens.colors.negative,
                    }}
                  >
                    {formatEuro(lostDeals.reduce((s, d) => s + d.ventas, 0))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
