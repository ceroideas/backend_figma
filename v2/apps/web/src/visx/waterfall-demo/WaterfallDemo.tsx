import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { ThemeProvider, useTheme } from '@core/theme';
import { withAlpha } from '@core/theme/tokens';
import { ThemeSelector } from '@core/components';
import { WaterfallChart } from './WaterfallChart';
import { ForecastSection } from './ForecastSection';
import { DealsFunnelSection } from './DealsFunnelSection';
import { MultiSelect } from './MultiSelect';
import { RevoGridWrapper } from './RevoGridWrapper';
import { useTableData, useDataset, useAccountProfiles } from './useDbData';
import { DiffModal } from './DiffModal';
import {
  buildDataset,
  CATEGORY_ORDER,
  CATEGORY_LABELS,
  PERIOD_YEAR,
  PERIOD_QUARTER,
  PERIOD_YTD,
  PERIOD_MONTH,
} from './computations';
import type { Account, AccountTransition, AccountProfile, WaterfallData } from './types';

type DemoTab = 'lifecycle' | 'forecast' | 'dealsFunnel' | 'data' | 'accounts' | 'accountPlan';

// ---------------------------------------------------------------------------
// SectionHeader — reusable card title/subtitle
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
// Inline SVG icons
// ---------------------------------------------------------------------------

function IconActivity({ className }: { className?: string }) {
  return (
    <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  );
}

function IconUserPlus({ style }: { style?: React.CSSProperties }) {
  return (
    <svg style={style} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><line x1="20" y1="8" x2="20" y2="14" /><line x1="23" y1="11" x2="17" y2="11" />
    </svg>
  );
}

function IconRefreshCw({ style }: { style?: React.CSSProperties }) {
  return (
    <svg style={style} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  );
}

function IconTrendingUp({ style }: { style?: React.CSSProperties }) {
  return (
    <svg style={style} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" />
    </svg>
  );
}

function IconTrendingDown({ style }: { style?: React.CSSProperties }) {
  return (
    <svg style={style} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" /><polyline points="17 18 23 18 23 12" />
    </svg>
  );
}

function IconMinus({ style }: { style?: React.CSSProperties }) {
  return (
    <svg style={style} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function IconArrowRight({ style }: { style?: React.CSSProperties }) {
  return (
    <svg style={style} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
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

function IconFilter({ style }: { style?: React.CSSProperties }) {
  return (
    <svg style={style} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  );
}

function IconChevronRight({ style }: { style?: React.CSSProperties }) {
  return (
    <svg style={style} width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Category card config
// ---------------------------------------------------------------------------

type CategoryKey = (typeof CATEGORY_ORDER)[number];

function useCategoryConfig() {
  const { tokens } = useTheme();
  return useMemo<Record<CategoryKey, {
    icon: React.FC<{ style?: React.CSSProperties }>;
    color: string;
  }>>(() => ({
    new_client: { icon: IconUserPlus, color: tokens.colors.positive },
    recovery: { icon: IconRefreshCw, color: tokens.colors.series.teal },
    expansion: { icon: IconTrendingUp, color: tokens.colors.series.green },
    contraction: { icon: IconTrendingDown, color: tokens.colors.warning },
    churn: { icon: IconMinus, color: tokens.colors.negative },
    untouched: { icon: IconArrowRight, color: tokens.colors.textMuted },
  }), [tokens]);
}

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

function formatEuroSigned(value: number): string {
  const formatted = formatEuro(Math.abs(value));
  if (value > 0) return `+${formatted}`;
  if (value < 0) return `-${formatted}`;
  return formatted;
}

// ---------------------------------------------------------------------------
// Filtering + recomputation
// ---------------------------------------------------------------------------

function filterAndRecompute(
  data: WaterfallData,
  kamFilter: string[],
  countryFilter: string[],
  sourceAccounts: Account[],
): WaterfallData {
  // If no filters active, return the pre-computed dataset as-is
  if (kamFilter.length === 0 && countryFilter.length === 0) return data;

  // Rebuild from source accounts with KAM/Country filtering at the account level
  let accounts = sourceAccounts;
  if (kamFilter.length > 0) accounts = accounts.filter((a) => kamFilter.includes(a.kamOwner));
  if (countryFilter.length > 0) accounts = accounts.filter((a) => countryFilter.includes(a.country));

  return buildDataset(accounts, data.periodStart, data.periodEnd);
}

// ---------------------------------------------------------------------------
// Sort helpers
// ---------------------------------------------------------------------------

type SortField = 'accountName' | 'kamOwner' | 'country' | 'startVentas' | 'endVentas' | 'ventasImpact';
type SortDir = 'asc' | 'desc';

function sortTransitions(
  transitions: AccountTransition[],
  field: SortField,
  dir: SortDir,
): AccountTransition[] {
  const sorted = [...transitions];
  sorted.sort((a, b) => {
    let cmp: number;
    if (field === 'accountName' || field === 'kamOwner' || field === 'country') {
      cmp = a[field].localeCompare(b[field]);
    } else {
      cmp = (a[field] as number) - (b[field] as number);
    }
    return dir === 'asc' ? cmp : -cmp;
  });
  return sorted;
}

// ---------------------------------------------------------------------------
// DrillDownTable — inline row expansion with deal details (Phase 7)
// ---------------------------------------------------------------------------

function DrillDownTable({
  rows,
  categoryColor,
  onViewPlan,
}: {
  rows: AccountTransition[];
  categoryColor: string;
  onViewPlan?: (accountId: string) => void;
}) {
  const { tokens } = useTheme();
  const [sortField, setSortField] = useState<SortField>('ventasImpact');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const sorted = useMemo(() => sortTransitions(rows, sortField, sortDir), [rows, sortField, sortDir]);

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('desc'); }
  };

  const numStyle: React.CSSProperties = {
    fontFamily: tokens.fonts.ui,
    fontVariantNumeric: 'tabular-nums',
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

  const SortArrow = ({ field }: { field: SortField }) =>
    sortField === field ? (
      <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" style={{ display: 'inline', marginLeft: 2, transform: sortDir === 'asc' ? 'rotate(180deg)' : undefined }}>
        <path d="M1.5 3L4 5.5L6.5 3" />
      </svg>
    ) : null;

  const total = sorted.reduce((s, r) => s + r.ventasImpact, 0);

  return (
    <div style={{ maxHeight: 450, overflow: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: tokens.fonts.ui }}>
        <thead>
          <tr>
            <th style={{ ...thStyle, width: 28 }} />
            <th style={thStyle} onClick={() => handleSort('accountName')}>Account <SortArrow field="accountName" /></th>
            <th style={thStyle} onClick={() => handleSort('kamOwner')}>KAM <SortArrow field="kamOwner" /></th>
            <th style={thStyle} onClick={() => handleSort('country')}>Country <SortArrow field="country" /></th>
            <th style={{ ...thStyle, textAlign: 'right' }} onClick={() => handleSort('startVentas')}>Ventas previas <SortArrow field="startVentas" /></th>
            <th style={{ ...thStyle, textAlign: 'right' }} onClick={() => handleSort('endVentas')}>Ventas actuales <SortArrow field="endVentas" /></th>
            <th style={{ ...thStyle, textAlign: 'right' }} onClick={() => handleSort('ventasImpact')}>Impact <SortArrow field="ventasImpact" /></th>
            {onViewPlan && <th style={{ ...thStyle, width: 60, textAlign: 'center' }}>Plan</th>}
          </tr>
        </thead>
        <tbody>
          {sorted.map((t) => {
            const isExpanded = expandedId === t.accountId;
            return (
              <React.Fragment key={t.accountId}>
                <tr
                  style={{
                    cursor: 'pointer',
                    transition: 'background 100ms',
                    background: isExpanded ? withAlpha(categoryColor, 0.04) : undefined,
                  }}
                  onClick={() => setExpandedId(isExpanded ? null : t.accountId)}
                  onMouseEnter={e => { if (!isExpanded) e.currentTarget.style.background = tokens.colors.surfaceHover; }}
                  onMouseLeave={e => { if (!isExpanded) e.currentTarget.style.background = ''; }}
                >
                  <td style={{ padding: '6px 8px', borderBottom: isExpanded ? 'none' : `1px solid ${tokens.colors.borderLight}`, textAlign: 'center' }}>
                    <IconChevronRight style={{
                      color: tokens.colors.textMuted,
                      transition: 'transform 200ms',
                      transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                    }} />
                  </td>
                  <td style={{ padding: '6px 10px', fontSize: 12, borderBottom: isExpanded ? 'none' : `1px solid ${tokens.colors.borderLight}`, color: tokens.colors.textPrimary, fontWeight: 500 }}>{t.accountName}</td>
                  <td style={{ padding: '6px 10px', fontSize: 11, borderBottom: isExpanded ? 'none' : `1px solid ${tokens.colors.borderLight}`, color: tokens.colors.textSecondary }}>{t.kamOwner}</td>
                  <td style={{ padding: '6px 10px', fontSize: 11, borderBottom: isExpanded ? 'none' : `1px solid ${tokens.colors.borderLight}`, color: tokens.colors.textSecondary }}>{t.country}</td>
                  <td style={{ padding: '6px 10px', textAlign: 'right', ...numStyle, fontSize: 11, borderBottom: isExpanded ? 'none' : `1px solid ${tokens.colors.borderLight}`, color: tokens.colors.textSecondary }}>{formatEuro(t.startVentas)}</td>
                  <td style={{ padding: '6px 10px', textAlign: 'right', ...numStyle, fontSize: 11, borderBottom: isExpanded ? 'none' : `1px solid ${tokens.colors.borderLight}`, color: tokens.colors.textSecondary }}>{formatEuro(t.endVentas)}</td>
                  <td style={{ padding: '6px 10px', textAlign: 'right', borderBottom: isExpanded ? 'none' : `1px solid ${tokens.colors.borderLight}` }}>
                    <span style={{
                      ...numStyle,
                      fontSize: 11,
                      fontWeight: 600,
                      color: t.ventasImpact > 0 ? tokens.colors.positive : t.ventasImpact < 0 ? tokens.colors.negative : tokens.colors.textMuted,
                    }}>
                      {formatEuroSigned(t.ventasImpact)}
                    </span>
                  </td>
                  {onViewPlan && (
                    <td style={{ padding: '4px 6px', textAlign: 'center', borderBottom: isExpanded ? 'none' : `1px solid ${tokens.colors.borderLight}` }}>
                      <button
                        onClick={(e) => { e.stopPropagation(); onViewPlan(t.accountId); }}
                        style={{
                          padding: '2px 6px', fontSize: 9, fontWeight: 600,
                          border: `1px solid ${tokens.colors.accent}`,
                          background: withAlpha(tokens.colors.accent, 0.06),
                          color: tokens.colors.accent,
                          cursor: 'pointer', fontFamily: tokens.fonts.ui,
                          textTransform: 'uppercase', letterSpacing: '0.03em',
                        }}
                        title="View Account Plan"
                      >
                        View
                      </button>
                    </td>
                  )}
                </tr>
                {/* Expanded deals */}
                {isExpanded && t.deals.length > 0 && (
                  <tr>
                    <td colSpan={onViewPlan ? 8 : 7} style={{ padding: 0, borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
                      <div style={{
                        background: withAlpha(categoryColor, 0.03),
                        padding: '8px 16px 8px 42px',
                      }}>
                        <div style={{ fontSize: 10, fontWeight: 600, color: tokens.colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>
                          Deals ({t.deals.length})
                        </div>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                          <thead>
                            <tr>
                              <th style={{ ...thStyle, position: 'static', fontSize: 9, padding: '4px 8px', background: withAlpha(categoryColor, 0.06) }}>Deal Name</th>
                              <th style={{ ...thStyle, position: 'static', fontSize: 9, padding: '4px 8px', background: withAlpha(categoryColor, 0.06) }}>Stage</th>
                              <th style={{ ...thStyle, position: 'static', fontSize: 9, padding: '4px 8px', textAlign: 'right', background: withAlpha(categoryColor, 0.06) }}>Ventas</th>
                              <th style={{ ...thStyle, position: 'static', fontSize: 9, padding: '4px 8px', textAlign: 'right', background: withAlpha(categoryColor, 0.06) }}>Probability</th>
                              {t.deals.some(d => d.closingDate) && (
                                <th style={{ ...thStyle, position: 'static', fontSize: 9, padding: '4px 8px', background: withAlpha(categoryColor, 0.06) }}>Closing Date</th>
                              )}
                            </tr>
                          </thead>
                          <tbody>
                            {t.deals.map((deal) => (
                              <tr key={deal.dealId}>
                                <td style={{ padding: '4px 8px', fontSize: 11, color: tokens.colors.textPrimary, borderBottom: `1px solid ${tokens.colors.borderLight}` }}>{deal.dealName}</td>
                                <td style={{ padding: '4px 8px', fontSize: 10, color: tokens.colors.textSecondary, borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
                                  <span style={{
                                    fontSize: 9, fontWeight: 600, textTransform: 'uppercase',
                                    color: categoryColor, background: withAlpha(categoryColor, 0.1),
                                    padding: '1px 5px', letterSpacing: '0.03em',
                                  }}>
                                    {deal.stage}
                                  </span>
                                </td>
                                <td style={{ padding: '4px 8px', textAlign: 'right', ...numStyle, fontSize: 11, fontWeight: 600, borderBottom: `1px solid ${tokens.colors.borderLight}`, color: deal.ventas >= 0 ? tokens.colors.positive : tokens.colors.negative }}>
                                  {formatEuroSigned(deal.ventas)}
                                </td>
                                <td style={{ padding: '4px 8px', textAlign: 'right', ...numStyle, fontSize: 11, borderBottom: `1px solid ${tokens.colors.borderLight}`, color: tokens.colors.textSecondary }}>
                                  {deal.probability}%
                                </td>
                                {t.deals.some(d => d.closingDate) && (
                                  <td style={{ padding: '4px 8px', fontSize: 10, color: tokens.colors.textMuted, borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
                                    {deal.closingDate ?? '—'}
                                  </td>
                                )}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </td>
                  </tr>
                )}
                {isExpanded && t.deals.length === 0 && (
                  <tr>
                    <td colSpan={onViewPlan ? 8 : 7} style={{ padding: '8px 16px 8px 42px', borderBottom: `1px solid ${tokens.colors.borderLight}`, background: withAlpha(categoryColor, 0.03) }}>
                      <span style={{ fontSize: 11, color: tokens.colors.textMuted, fontStyle: 'italic' }}>No deals recorded</span>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
        <tfoot>
          <tr style={{ background: tokens.colors.surfaceAlt }}>
            <td colSpan={onViewPlan ? 7 : 6} style={{ padding: '8px 10px', fontWeight: 600, fontSize: 12, color: tokens.colors.textSecondary, borderTop: `1px solid ${tokens.colors.border}` }}>
              Total ({sorted.length} accounts)
            </td>
            <td style={{ padding: '8px 10px', textAlign: 'right', borderTop: `1px solid ${tokens.colors.border}` }}>
              <span style={{
                ...numStyle,
                fontSize: 13,
                fontWeight: 700,
                color: total > 0 ? tokens.colors.positive : total < 0 ? tokens.colors.negative : tokens.colors.textMuted,
              }}>
                {formatEuroSigned(total)}
              </span>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function WaterfallDemo({ chatSlot }: { chatSlot?: React.ReactNode }) {
  return (
    <ThemeProvider>
      <WaterfallDemoInner />
      {chatSlot}
    </ThemeProvider>
  );
}

function WaterfallDemoInner() {
  const { tokens } = useTheme();
  const CATEGORY_CONFIG = useCategoryConfig();

  const [activeTab, setActiveTab] = useState<DemoTab>('lifecycle');
  const [preset, setPreset] = useState('Last Year');
  const [kamFilter, setKamFilter] = useState<string[]>([]);
  const [countryFilter, setCountryFilter] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [planAccountId, setPlanAccountId] = useState<string | null>(null);

  // Live DB data
  const { accounts: dbAccounts, loading: dbLoading, error: dbError } = useDataset();

  // Lazy-load AccountPlanView
  const [AccountPlanView, setAccountPlanView] = useState<React.ComponentType<{
    accountId: string | null;
    onSelectAccount: (id: string | null) => void;
  }> | null>(null);
  React.useEffect(() => {
    if (activeTab === 'accountPlan' && !AccountPlanView) {
      import('./AccountPlanView').then((mod) => setAccountPlanView(() => mod.AccountPlanView));
    }
  }, [activeTab, AccountPlanView]);

  // Preset → date range mapping
  const PRESET_DATES: Record<string, { start: string; end: string }> = {
    'Last Year': PERIOD_YEAR,
    'Last Quarter': PERIOD_QUARTER,
    'YTD': PERIOD_YTD,
    'Last Month': PERIOD_MONTH,
  };

  // Editable date range — initialized from default preset
  const [dateFrom, setDateFrom] = useState<string>(PERIOD_YEAR.start);
  const [dateTo, setDateTo] = useState<string>(PERIOD_YEAR.end);

  // Sync preset buttons → date inputs
  const handlePresetClick = useCallback((p: string) => {
    setPreset(p);
    setSelectedCategory(null);
    const dates = PRESET_DATES[p];
    if (dates) {
      setDateFrom(dates.start);
      setDateTo(dates.end);
    }
  }, []);

  // Compute data from live DB accounts
  const rawData = useMemo(() => {
    if (dbAccounts.length === 0) return null;
    return buildDataset(dbAccounts, dateFrom, dateTo);
  }, [dbAccounts, dateFrom, dateTo]);

  const filteredData = useMemo(() => {
    if (!rawData) return null;
    return filterAndRecompute(rawData, kamFilter, countryFilter, dbAccounts);
  }, [rawData, kamFilter, countryFilter, dbAccounts]);
  const steps = filteredData?.steps ?? [];
  const categories = filteredData?.categories ?? [];
  const transitions = filteredData?.transitions ?? [];

  const drillRows = useMemo(() => {
    if (!selectedCategory) return [];
    return transitions.filter((t) => t.category === selectedCategory);
  }, [transitions, selectedCategory]);

  const handleBarClick = useCallback((stepName: string) => {
    const entry = Object.entries(CATEGORY_LABELS).find(([, label]) => label === stepName);
    if (entry) {
      setSelectedCategory((prev) => (prev === entry[0] ? null : entry[0]));
    }
  }, []);

  const handleCategoryClick = useCallback((key: string) => {
    setSelectedCategory((prev) => (prev === key ? null : key));
  }, []);

  const catConfig = selectedCategory
    ? CATEGORY_CONFIG[selectedCategory as CategoryKey]
    : null;
  const catLabel = selectedCategory ? CATEGORY_LABELS[selectedCategory] : '';

  const presets = Object.keys(PRESET_DATES);

  const numStyle: React.CSSProperties = {
    fontFamily: tokens.fonts.ui,
    fontVariantNumeric: 'tabular-nums',
  };

  const dateInputStyle: React.CSSProperties = {
    padding: '4px 8px',
    border: `1px solid ${tokens.colors.border}`,
    background: tokens.colors.surface,
    fontSize: 11,
    color: tokens.colors.textPrimary,
    fontFamily: tokens.fonts.ui,
    fontVariantNumeric: 'tabular-nums',
    outline: 'none',
    borderRadius: 0,
  };

  return (
    <div style={{
      maxWidth: 1200,
      margin: '0 auto',
      padding: 24,
      display: 'flex',
      flexDirection: 'column',
      gap: 20,
      fontFamily: tokens.fonts.ui,
      color: tokens.colors.textPrimary,
    }}>
      {/* Back link */}
      <a href="/" style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        fontSize: 12,
        color: tokens.colors.textMuted,
        textDecoration: 'none',
      }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        Back to Showcase
      </a>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, borderBottom: `1px solid ${tokens.colors.border}`, paddingBottom: 12 }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 32,
          height: 32,
          background: tokens.colors.accent,
          color: '#fff',
        }}>
          <IconActivity />
        </div>
        <div style={{ flex: 1 }}>
          <h1 style={{
            fontSize: 18,
            fontWeight: 700,
            color: tokens.colors.textPrimary,
            margin: 0,
            letterSpacing: '-0.01em',
          }}>
            Smart Cockpit
          </h1>
          <p style={{
            fontSize: 12,
            color: tokens.colors.textMuted,
            margin: 0,
          }}>
            Financial analysis toolkit demo
          </p>
        </div>
        <ThemeSelector />
      </div>

      {/* Tab navigation */}
      <div style={{ display: 'flex', gap: 0, borderBottom: `1px solid ${tokens.colors.border}` }}>
        {([
          { key: 'lifecycle' as DemoTab, label: 'Historic' },
          { key: 'forecast' as DemoTab, label: 'Forecast' },
          { key: 'dealsFunnel' as DemoTab, label: 'Deals Funnel' },
          { key: 'accounts' as DemoTab, label: 'Account Analysis' },
          { key: 'accountPlan' as DemoTab, label: 'Account Plan' },
          { key: 'data' as DemoTab, label: 'Data' },
        ]).map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '8px 16px',
              fontSize: 12,
              fontWeight: activeTab === tab.key ? 600 : 400,
              color: activeTab === tab.key ? tokens.colors.textPrimary : tokens.colors.textMuted,
              background: 'none',
              border: 'none',
              borderBottom: activeTab === tab.key ? `2px solid ${tokens.colors.accent}` : '2px solid transparent',
              marginBottom: -1,
              cursor: 'pointer',
              transition: 'all 150ms',
              fontFamily: tokens.fonts.ui,
              letterSpacing: '0.02em',
              textTransform: 'uppercase',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Forecast tab */}
      {activeTab === 'forecast' && <ForecastSection onViewPlan={(id) => { setPlanAccountId(id); setActiveTab('accountPlan'); }} />}

      {/* Deals Funnel tab */}
      {activeTab === 'dealsFunnel' && <DealsFunnelSection onViewPlan={(id) => { setPlanAccountId(id); setActiveTab('accountPlan'); }} />}

      {/* Account Analysis tab */}
      {activeTab === 'accounts' && <AccountAnalysis dataset={rawData} onViewPlan={(id) => { setPlanAccountId(id); setActiveTab('accountPlan'); }} />}

      {/* Account Plan tab */}
      {activeTab === 'accountPlan' && (
        AccountPlanView ? (
          <AccountPlanView accountId={planAccountId} onSelectAccount={setPlanAccountId} />
        ) : (
          <div style={{ padding: 40, textAlign: 'center', color: tokens.colors.textMuted, fontSize: 12 }}>Loading...</div>
        )
      )}

      {/* Data tab */}
      {activeTab === 'data' && (
        <DataExplorer onViewPlan={(id) => { setPlanAccountId(id); setActiveTab('accountPlan'); }} />
      )}

      {/* Historic tab */}
      {activeTab === 'lifecycle' && <>

      {dbLoading && (
        <div style={{ padding: 40, textAlign: 'center', color: tokens.colors.textMuted, fontSize: 12 }}>
          Loading account data...
        </div>
      )}
      {dbError && (
        <div style={{ padding: 24, textAlign: 'center', color: tokens.colors.negative, fontSize: 12, border: `1px solid ${tokens.colors.borderLight}`, background: tokens.colors.surface }}>
          Failed to load data: {dbError}
        </div>
      )}

      {!dbLoading && !dbError && <>
      {/* Controls */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 10,
      }}>
        <div style={{
          display: 'flex',
          border: `1px solid ${tokens.colors.border}`,
          overflow: 'hidden',
        }}>
          {presets.map((p) => (
            <button
              key={p}
              onClick={() => handlePresetClick(p)}
              style={{
                padding: '5px 10px',
                fontSize: 11,
                fontWeight: 500,
                border: 'none',
                cursor: 'pointer',
                transition: 'all 150ms',
                background: preset === p ? tokens.colors.textPrimary : tokens.colors.surface,
                color: preset === p ? tokens.colors.surface : tokens.colors.textSecondary,
                fontFamily: tokens.fonts.ui,
              }}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Editable date inputs */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          fontSize: 11,
          color: tokens.colors.textMuted,
        }}>
          <span style={{ fontWeight: 500, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>From</span>
          <input
            type="date"
            value={dateFrom}
            onChange={e => { setDateFrom(e.target.value); setPreset(''); }}
            style={dateInputStyle}
          />
          <span style={{ fontWeight: 500, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>To</span>
          <input
            type="date"
            value={dateTo}
            onChange={e => { setDateTo(e.target.value); setPreset(''); }}
            style={dateInputStyle}
          />
        </div>

        <div style={{ flex: 1 }} />

        {/* KAM multi-select */}
        <MultiSelect
          label="KAMs"
          options={rawData?.filters.kams ?? []}
          selected={kamFilter}
          onChange={(sel) => { setKamFilter(sel); setSelectedCategory(null); }}
          icon={<IconFilter />}
        />

        {/* Country multi-select */}
        <MultiSelect
          label="Countries"
          options={rawData?.filters.countries ?? []}
          selected={countryFilter}
          onChange={(sel) => { setCountryFilter(sel); setSelectedCategory(null); }}
          icon={<IconFilter />}
        />
      </div>

      {/* Chart */}
      <div style={{
        border: `1px solid ${tokens.colors.borderLight}`,
        background: tokens.colors.surface,
        boxShadow: tokens.shadows.card,
        overflow: 'hidden',
      }}>
        <div style={{ height: 4, background: tokens.colors.accent, width: '100%' }} />
        <div style={{ padding: 16 }}>
          <SectionHeader title="Ventas Waterfall" subtitle="Ventas recurrentes changes by category" />
          <WaterfallChart steps={steps} onBarClick={handleBarClick} />
        </div>
      </div>

      {/* Category cards */}
      <div style={{
        border: `1px solid ${tokens.colors.borderLight}`,
        background: tokens.colors.surface,
        boxShadow: tokens.shadows.card,
        overflow: 'hidden',
      }}>
        <div style={{ height: 4, background: tokens.colors.accent, width: '100%' }} />
        <div style={{ padding: 16 }}>
          <SectionHeader title="Category Breakdown" subtitle="Impact by movement type" />
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 1fr)',
            gap: 12,
          }}>
            {categories.map((cat) => {
              const cfg = CATEGORY_CONFIG[cat.key as CategoryKey];
              if (!cfg) return null;
              const Icon = cfg.icon;
              const isActive = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  onClick={() => handleCategoryClick(cat.key)}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    padding: 0,
                    background: tokens.colors.surface,
                    cursor: 'pointer',
                    textAlign: 'left',
                    border: `1px solid ${isActive ? cfg.color : tokens.colors.borderLight}`,
                    boxShadow: isActive ? `0 0 0 1px ${cfg.color}` : tokens.shadows.card,
                    fontFamily: tokens.fonts.ui,
                    transition: 'all 100ms',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ height: 4, background: cfg.color, width: '100%' }} />
                  <div style={{ padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Icon style={{ color: cfg.color }} />
                      <span style={{ fontSize: 10, fontWeight: 600, color: cfg.color, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        {cat.label}
                      </span>
                    </div>
                    <div style={{ fontSize: 10, color: tokens.colors.textMuted }}>{cat.count} accounts</div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        ...numStyle,
                        color: cat.ventas > 0 ? tokens.colors.positive : cat.ventas < 0 ? tokens.colors.negative : tokens.colors.textMuted,
                      }}
                    >
                      {formatEuroSigned(cat.ventas)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Drill-down table */}
      {selectedCategory && catConfig && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          border: `1px solid ${tokens.colors.borderLight}`,
          boxShadow: tokens.shadows.card,
          overflow: 'hidden',
        }}>
          <div style={{ height: 4, background: catConfig.color, width: '100%' }} />
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 16px',
            background: withAlpha(catConfig.color, 0.06),
          }}>
            {React.createElement(catConfig.icon, { style: { color: catConfig.color } })}
            <div style={{ flex: 1 }}>
              <SectionHeader title={`${catLabel} Details`} subtitle="Account-level transactions" />
            </div>
            <span style={{ fontSize: 11, color: tokens.colors.textMuted }}>
              {drillRows.length} accounts
            </span>
            <button
              onClick={() => setSelectedCategory(null)}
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

          <DrillDownTable rows={drillRows} categoryColor={catConfig.color} onViewPlan={(id) => { setPlanAccountId(id); setActiveTab('accountPlan'); }} />
        </div>
      )}
      </>}
      </>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Data Explorer — Live DB with 6 RevoGrid sub-tabs
// ---------------------------------------------------------------------------

type DataSubTab = 'accounts' | 'deals' | 'contacts' | 'profiles' | 'position' | 'dynamics' | 'conversations';

const DATA_TABS: { key: DataSubTab; label: string; slug: string }[] = [
  { key: 'accounts', label: 'Accounts', slug: 'accounts' },
  { key: 'deals', label: 'Deals', slug: 'deals' },
  { key: 'contacts', label: 'Contacts', slug: 'contacts' },
  { key: 'profiles', label: 'Profiles', slug: 'profiles' },
  { key: 'position', label: 'Position', slug: 'position-scores' },
  { key: 'dynamics', label: 'Dynamics', slug: 'dynamics-scores' },
  { key: 'conversations', label: 'Conversations', slug: 'conversations' },
];

// Tables that have an account_id column for navigation
const ACCOUNT_LINKED_TABS: DataSubTab[] = ['accounts', 'deals', 'contacts', 'profiles', 'position', 'dynamics'];

function DataExplorer({ onViewPlan }: { onViewPlan?: (accountId: string) => void }) {
  const { tokens } = useTheme();
  const [subTab, setSubTab] = useState<DataSubTab>('accounts');
  const [showDiff, setShowDiff] = useState(false);
  const [uploadedRows, setUploadedRows] = useState<Record<string, unknown>[] | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);

  const tabConfig = DATA_TABS.find(t => t.key === subTab)!;
  const { rows, columns, loading, error, pkColumns, refetch } = useTableData(tabConfig.slug);

  const handleDownload = async () => {
    const { exportXls } = await import('@core/export/data/exportXls');
    exportXls(rows as any[], `waterfall-${tabConfig.slug}`);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { importXls } = await import('@core/export/import/importXls');
      const parsed = await importXls(file);
      setUploadedRows(parsed as Record<string, unknown>[]);
      setShowDiff(true);
    } catch (err: any) {
      alert(`Failed to parse file: ${err.message}`);
    }
    // Reset file input so the same file can be selected again
    e.target.value = '';
  };

  const handleDiffConfirm = async (changes: { modified: Record<string, unknown>[]; added: Record<string, unknown>[]; deleted: Record<string, unknown>[] }) => {
    try {
      const res = await fetch(`/api/waterfall/${tabConfig.slug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ changes }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({ error: 'Unknown error' }));
        alert(`Upload failed: ${data.error}`);
        return;
      }
      setShowDiff(false);
      setUploadedRows(null);
      refetch();
    } catch (err: any) {
      alert(`Upload failed: ${err.message}`);
    }
  };

  const handleDiffCancel = () => {
    setShowDiff(false);
    setUploadedRows(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, fontFamily: tokens.fonts.ui }}>
      {/* Sub-tab bar + actions */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', border: `1px solid ${tokens.colors.border}`, overflow: 'hidden', flexWrap: 'wrap' }}>
          {DATA_TABS.map(tab => (
            <button
              key={tab.key}
              onClick={() => setSubTab(tab.key)}
              style={{
                padding: '5px 12px',
                fontSize: 11,
                fontWeight: subTab === tab.key ? 600 : 400,
                border: 'none',
                cursor: 'pointer',
                background: subTab === tab.key ? tokens.colors.textPrimary : tokens.colors.surface,
                color: subTab === tab.key ? tokens.colors.surface : tokens.colors.textSecondary,
                fontFamily: tokens.fonts.ui,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            onClick={handleDownload}
            disabled={loading || rows.length === 0}
            style={{
              padding: '5px 10px',
              fontSize: 10,
              fontWeight: 600,
              border: `1px solid ${tokens.colors.border}`,
              background: tokens.colors.surface,
              color: tokens.colors.textSecondary,
              cursor: loading || rows.length === 0 ? 'default' : 'pointer',
              fontFamily: tokens.fonts.ui,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              opacity: loading || rows.length === 0 ? 0.5 : 1,
            }}
            title="Download as Excel"
          >
            Download
          </button>
          <button
            onClick={handleUploadClick}
            disabled={loading}
            style={{
              padding: '5px 10px',
              fontSize: 10,
              fontWeight: 600,
              border: `1px solid ${tokens.colors.accent}`,
              background: withAlpha(tokens.colors.accent, 0.06),
              color: tokens.colors.accent,
              cursor: loading ? 'default' : 'pointer',
              fontFamily: tokens.fonts.ui,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              opacity: loading ? 0.5 : 1,
            }}
            title="Upload Excel to update data"
          >
            Upload
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </div>
      </div>

      <DataSubTabContent
        slug={tabConfig.slug}
        tokens={tokens}
        rows={rows}
        columns={columns}
        loading={loading}
        error={error}
        onRowClick={
          subTab === 'conversations'
            ? (row: any) => { setSelectedThreadId(prev => prev === row.id ? null : row.id); }
            : ACCOUNT_LINKED_TABS.includes(subTab) && onViewPlan
              ? (row: any) => { const id = row.account_id; if (id && onViewPlan) onViewPlan(id); }
              : undefined
        }
      />

      {subTab === 'conversations' && selectedThreadId && (
        <ConversationDetail
          threadId={selectedThreadId}
          onClose={() => setSelectedThreadId(null)}
        />
      )}

      {showDiff && uploadedRows && (
        <DiffModal
          currentRows={rows}
          uploadedRows={uploadedRows}
          pkColumns={pkColumns}
          tableName={tabConfig.label}
          onConfirm={handleDiffConfirm}
          onCancel={handleDiffCancel}
        />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ConversationDetail — messages + browsable workspace files for a thread
// ---------------------------------------------------------------------------

interface ThreadMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  parts: any[];
}

interface WorkspaceItem {
  name: string;
  type: 'file' | 'directory';
  size?: number;
}

function ConversationDetail({
  threadId,
  onClose,
}: {
  threadId: string;
  onClose: () => void;
}) {
  const { tokens } = useTheme();
  const [messages, setMessages] = useState<ThreadMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [msgError, setMsgError] = useState<string | null>(null);

  // Workspace browser state
  const [browsePath, setBrowsePath] = useState<string>('');
  const [files, setFiles] = useState<WorkspaceItem[]>([]);
  const [loadingFiles, setLoadingFiles] = useState(true);
  const [filesError, setFilesError] = useState<string | null>(null);
  const [fileContent, setFileContent] = useState<{ path: string; content: string; size: number } | null>(null);
  const [loadingContent, setLoadingContent] = useState(false);

  const numStyle: React.CSSProperties = {
    fontFamily: tokens.fonts.ui,
    fontVariantNumeric: 'tabular-nums',
  };

  // Fetch messages
  useEffect(() => {
    setLoadingMessages(true);
    setMsgError(null);
    setMessages([]);
    fetch(`/api/threads/${threadId}/messages`)
      .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
      .then(data => { setMessages(data.messages ?? []); setLoadingMessages(false); })
      .catch(err => { setMsgError(err.message); setLoadingMessages(false); });
  }, [threadId]);

  // Fetch workspace files for current browsePath
  useEffect(() => {
    setLoadingFiles(true);
    setFilesError(null);
    setFiles([]);
    const qs = browsePath ? `?path=${encodeURIComponent(browsePath)}` : '';
    fetch(`/api/workspace/tree${qs}`)
      .then(r => {
        if (!r.ok) {
          if (r.status === 404) return { items: [] };
          throw new Error(`HTTP ${r.status}`);
        }
        return r.json();
      })
      .then(data => { setFiles(data.items ?? []); setLoadingFiles(false); })
      .catch(err => { setFilesError(err.message); setLoadingFiles(false); });
  }, [browsePath]);

  const handleItemClick = (item: WorkspaceItem) => {
    if (item.type === 'directory') {
      const newPath = browsePath ? `${browsePath}/${item.name}` : item.name;
      setBrowsePath(newPath);
      setFileContent(null);
    } else {
      // Read file content
      const filePath = browsePath ? `${browsePath}/${item.name}` : item.name;
      setLoadingContent(true);
      setFileContent(null);
      fetch(`/api/workspace/read?path=${encodeURIComponent(filePath)}`)
        .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
        .then(data => { setFileContent({ path: data.path, content: data.content, size: data.size }); setLoadingContent(false); })
        .catch(() => { setFileContent({ path: filePath, content: '(Unable to read file)', size: 0 }); setLoadingContent(false); });
    }
  };

  const handleNavigateUp = () => {
    const parts = browsePath.split('/').filter(Boolean);
    parts.pop();
    setBrowsePath(parts.join('/'));
    setFileContent(null);
  };

  const handleBreadcrumbClick = (index: number) => {
    if (index < 0) {
      setBrowsePath('');
    } else {
      const parts = browsePath.split('/').filter(Boolean);
      setBrowsePath(parts.slice(0, index + 1).join('/'));
    }
    setFileContent(null);
  };

  const extractTextFromParts = (parts: any[]): string => {
    if (!Array.isArray(parts)) return String(parts ?? '');
    return parts
      .filter((p: any) => p.type === 'text' || typeof p === 'string')
      .map((p: any) => typeof p === 'string' ? p : p.text ?? '')
      .join('');
  };

  const formatSize = (bytes: number): string => {
    if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
    if (bytes >= 1_000) return `${(bytes / 1_000).toFixed(1)} KB`;
    return `${bytes} B`;
  };

  const roleColor = (role: string) => {
    if (role === 'user') return tokens.colors.series.blue;
    if (role === 'assistant') return tokens.colors.series.emerald;
    return tokens.colors.textMuted;
  };

  const breadcrumbs = browsePath ? browsePath.split('/').filter(Boolean) : [];

  return (
    <div style={{
      border: `1px solid ${tokens.colors.borderLight}`,
      boxShadow: tokens.shadows.card,
      overflow: 'hidden',
    }}>
      <div style={{ height: 4, background: tokens.colors.series.violet, width: '100%' }} />

      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '8px 16px',
        background: withAlpha(tokens.colors.series.violet, 0.06),
      }}>
        <div style={{ flex: 1 }}>
          <SectionHeader title="Conversation Details" subtitle={`Thread ${threadId}`} />
        </div>
        <button onClick={onClose} style={{ padding: 4, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <IconX style={{ color: tokens.colors.textMuted }} />
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', minHeight: 300 }}>
        {/* Messages panel */}
        <div style={{ borderRight: `1px solid ${tokens.colors.borderLight}`, maxHeight: 500, overflow: 'auto', padding: 16 }}>
          <div style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: tokens.colors.textMuted, marginBottom: 8 }}>
            Messages ({messages.length})
          </div>
          {loadingMessages ? (
            <div style={{ padding: 20, textAlign: 'center', color: tokens.colors.textMuted, fontSize: 11 }}>Loading messages...</div>
          ) : msgError ? (
            <div style={{ padding: 12, color: tokens.colors.negative, fontSize: 11 }}>Error: {msgError}</div>
          ) : messages.length === 0 ? (
            <div style={{ padding: 20, textAlign: 'center', color: tokens.colors.textMuted, fontSize: 11, fontStyle: 'italic' }}>No messages found</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {messages.map((msg, i) => (
                <div key={msg.id || i} style={{
                  padding: '8px 12px',
                  background: msg.role === 'user' ? withAlpha(tokens.colors.series.blue, 0.04) : withAlpha(tokens.colors.series.emerald, 0.04),
                  border: `1px solid ${tokens.colors.borderLight}`,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <span style={{
                      fontSize: 9,
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: roleColor(msg.role),
                      background: withAlpha(roleColor(msg.role), 0.1),
                      padding: '1px 5px',
                    }}>
                      {msg.role}
                    </span>
                    <span style={{ fontSize: 9, color: tokens.colors.textMuted, ...numStyle }}>#{i + 1}</span>
                  </div>
                  <div style={{
                    fontSize: 11,
                    color: tokens.colors.textPrimary,
                    lineHeight: 1.5,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    maxHeight: 200,
                    overflow: 'hidden',
                  }}>
                    {extractTextFromParts(msg.parts).slice(0, 1000)}
                    {extractTextFromParts(msg.parts).length > 1000 && (
                      <span style={{ color: tokens.colors.textMuted, fontStyle: 'italic' }}> ... (truncated)</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Workspace file browser */}
        <div style={{ maxHeight: 500, overflow: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: tokens.colors.textMuted }}>
            Workspace Files
          </div>

          {/* Breadcrumbs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap', fontSize: 10 }}>
            <button
              onClick={() => handleBreadcrumbClick(-1)}
              style={{
                background: 'none', border: 'none', cursor: 'pointer', padding: '2px 4px',
                fontFamily: tokens.fonts.ui, fontSize: 10, fontWeight: 600,
                color: browsePath ? tokens.colors.series.teal : tokens.colors.textPrimary,
              }}
            >
              workspace
            </button>
            {breadcrumbs.map((seg, i) => (
              <React.Fragment key={i}>
                <span style={{ color: tokens.colors.textMuted }}>/</span>
                <button
                  onClick={() => handleBreadcrumbClick(i)}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer', padding: '2px 4px',
                    fontFamily: tokens.fonts.ui, fontSize: 10, fontWeight: 600,
                    color: i === breadcrumbs.length - 1 ? tokens.colors.textPrimary : tokens.colors.series.teal,
                  }}
                >
                  {seg}
                </button>
              </React.Fragment>
            ))}
          </div>

          {/* File listing */}
          {loadingFiles ? (
            <div style={{ padding: 20, textAlign: 'center', color: tokens.colors.textMuted, fontSize: 11 }}>Loading files...</div>
          ) : filesError ? (
            <div style={{ padding: 12, color: tokens.colors.textMuted, fontSize: 11, fontStyle: 'italic' }}>Workspace not available</div>
          ) : files.length === 0 && !browsePath ? (
            <div style={{ padding: 20, textAlign: 'center', color: tokens.colors.textMuted, fontSize: 11, fontStyle: 'italic' }}>No workspace files found</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {/* Back button when in a subdirectory */}
              {browsePath && (
                <button
                  onClick={handleNavigateUp}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '5px 10px', background: tokens.colors.surfaceAlt,
                    border: `1px solid ${tokens.colors.borderLight}`,
                    cursor: 'pointer', fontFamily: tokens.fonts.ui, textAlign: 'left', width: '100%',
                  }}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={tokens.colors.textMuted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6" />
                  </svg>
                  <span style={{ fontSize: 10, color: tokens.colors.textMuted, fontWeight: 500 }}>..</span>
                </button>
              )}

              {/* Directories first, then files */}
              {[...files].sort((a, b) => {
                if (a.type !== b.type) return a.type === 'directory' ? -1 : 1;
                return a.name.localeCompare(b.name);
              }).map(f => (
                <button
                  key={f.name}
                  onClick={() => handleItemClick(f)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '5px 10px',
                    background: fileContent?.path?.endsWith(f.name) ? withAlpha(tokens.colors.series.violet, 0.08) : tokens.colors.surface,
                    border: `1px solid ${tokens.colors.borderLight}`,
                    cursor: 'pointer', fontFamily: tokens.fonts.ui, textAlign: 'left',
                    transition: 'background 100ms', width: '100%',
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={f.type === 'directory' ? tokens.colors.series.amber : tokens.colors.series.teal} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {f.type === 'directory' ? (
                      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                    ) : (
                      <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /></>
                    )}
                  </svg>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: 11, fontWeight: 500, color: tokens.colors.textPrimary,
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {f.name}
                    </div>
                    {f.size != null && (
                      <div style={{ fontSize: 9, color: tokens.colors.textMuted, ...numStyle }}>
                        {formatSize(f.size)}
                      </div>
                    )}
                  </div>
                  {f.type === 'directory' && (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={tokens.colors.textMuted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* File content preview */}
          {loadingContent && (
            <div style={{ padding: 12, textAlign: 'center', color: tokens.colors.textMuted, fontSize: 11 }}>Loading file...</div>
          )}
          {fileContent && !loadingContent && (
            <div>
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                marginBottom: 4,
              }}>
                <div style={{
                  fontSize: 10, fontWeight: 600, textTransform: 'uppercase',
                  letterSpacing: '0.05em', color: tokens.colors.textMuted,
                }}>
                  {fileContent.path.split('/').pop()}
                </div>
                <span style={{ fontSize: 9, color: tokens.colors.textMuted, ...numStyle }}>
                  {formatSize(fileContent.size)}
                </span>
              </div>
              <div style={{
                padding: 10,
                background: tokens.colors.surfaceAlt,
                border: `1px solid ${tokens.colors.borderLight}`,
                fontSize: 10,
                fontFamily: 'monospace',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                maxHeight: 250,
                overflow: 'auto',
                color: tokens.colors.textPrimary,
                lineHeight: 1.5,
              }}>
                {fileContent.content.slice(0, 5000)}
                {fileContent.content.length > 5000 && '\n... (truncated)'}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DataSubTabContent({
  slug,
  tokens,
  rows,
  columns,
  loading,
  error,
  onRowClick,
}: {
  slug: string;
  tokens: any;
  rows: Record<string, unknown>[];
  columns: { name: string; prop: string; size: number; sortable: boolean }[];
  loading: boolean;
  error: string | null;
  onRowClick?: (row: any) => void;
}) {
  if (loading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        height: 300, color: tokens.colors.textMuted, fontSize: 12, fontFamily: tokens.fonts.ui,
      }}>
        <svg style={{ animation: 'spin 1s linear infinite', width: 16, height: 16, marginRight: 6 }} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity={0.25} />
          <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" opacity={0.75} />
        </svg>
        Loading table data...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        padding: 24, textAlign: 'center', color: tokens.colors.negative,
        fontSize: 12, fontFamily: tokens.fonts.ui,
        border: `1px solid ${tokens.colors.borderLight}`,
        background: tokens.colors.surface,
      }}>
        Failed to load data: {error}
      </div>
    );
  }

  return (
    <div style={{
      border: `1px solid ${tokens.colors.borderLight}`,
      boxShadow: tokens.shadows.card,
      overflow: 'hidden',
      height: 500,
    }}>
      <div style={{ height: 4, background: tokens.colors.accent, width: '100%' }} />
      <div style={{ height: 'calc(100% - 4px)' }}>
        <RevoGridWrapper
          columns={columns}
          source={rows}
          themeTokens={tokens}
          filter
          resize
          rowHeaders
          onRowClick={onRowClick ? (row: any) => onRowClick(row) : undefined}
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// (AccountsTable and DealsTable removed — replaced by RevoGrid in DataExplorer)
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// AccountAnalysis — CRM + ERP account profiling (Phase 9 / new tab)
// ---------------------------------------------------------------------------

function AccountAnalysis({ dataset, onViewPlan }: { dataset: WaterfallData | null; onViewPlan?: (accountId: string) => void }) {
  const { tokens } = useTheme();
  const CATEGORY_CONFIG = useCategoryConfig();
  const { profiles, loading: profilesLoading, error: profilesError } = useAccountProfiles();
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState('');
  const [tierFilter, setTierFilter] = React.useState<string[]>([]);

  // Merge with transition data for category info
  const accountsWithContext = useMemo(() => {
    if (!dataset) return profiles.map(p => ({ ...p, transition: undefined as AccountTransition | undefined }));
    const transMap = new Map(dataset.transitions.map(t => [t.accountId, t]));
    return profiles.map(p => ({
      ...p,
      transition: transMap.get(p.accountId),
    }));
  }, [profiles, dataset]);

  const filtered = useMemo(() => {
    let rows = accountsWithContext;
    if (search) {
      const q = search.toLowerCase();
      rows = rows.filter(r =>
        r.accountName.toLowerCase().includes(q) ||
        r.industry.toLowerCase().includes(q) ||
        r.accountId.toLowerCase().includes(q),
      );
    }
    if (tierFilter.length > 0) rows = rows.filter(r => tierFilter.includes(r.accountTier));
    return rows;
  }, [accountsWithContext, search, tierFilter]);

  const selected = useMemo(
    () => selectedId ? filtered.find(a => a.accountId === selectedId) : null,
    [filtered, selectedId],
  );

  const numStyle: React.CSSProperties = {
    fontFamily: tokens.fonts.ui,
    fontVariantNumeric: 'tabular-nums',
  };

  if (profilesLoading) {
    return <div style={{ padding: 40, textAlign: 'center', color: tokens.colors.textMuted, fontSize: 12 }}>Loading account data...</div>;
  }
  if (profilesError) {
    return (
      <div style={{ padding: 24, textAlign: 'center', color: tokens.colors.negative, fontSize: 12, border: `1px solid ${tokens.colors.borderLight}`, background: tokens.colors.surface }}>
        Failed to load account profiles: {profilesError}
      </div>
    );
  }

  const tiers = ['Enterprise', 'Mid-Market', 'SMB'];

  // Health score color
  const healthColor = (score: number) =>
    score >= 70 ? tokens.colors.positive :
    score >= 40 ? tokens.colors.warning :
    tokens.colors.negative;

  // Satisfaction color
  const satColor = (rating: number) =>
    rating >= 4 ? tokens.colors.positive :
    rating >= 3 ? tokens.colors.warning :
    tokens.colors.negative;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, fontFamily: tokens.fonts.ui }}>
      {/* Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <input
          type="text"
          placeholder="Search accounts..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            padding: '5px 10px', fontSize: 11,
            border: `1px solid ${tokens.colors.border}`,
            background: tokens.colors.surface,
            color: tokens.colors.textPrimary,
            fontFamily: tokens.fonts.ui,
            outline: 'none', borderRadius: 0, width: 200,
          }}
        />
        <div style={{ display: 'flex', border: `1px solid ${tokens.colors.border}`, overflow: 'hidden' }}>
          {tiers.map(tier => (
            <button
              key={tier}
              onClick={() => setTierFilter(prev =>
                prev.includes(tier) ? prev.filter(t => t !== tier) : [...prev, tier]
              )}
              style={{
                padding: '5px 10px', fontSize: 11, fontWeight: 500,
                border: 'none', cursor: 'pointer',
                background: tierFilter.includes(tier) ? tokens.colors.textPrimary : tokens.colors.surface,
                color: tierFilter.includes(tier) ? tokens.colors.surface : tokens.colors.textSecondary,
                fontFamily: tokens.fonts.ui,
              }}
            >
              {tier}
            </button>
          ))}
        </div>
        <div style={{ flex: 1 }} />
        <span style={{ fontSize: 11, color: tokens.colors.textMuted }}>{filtered.length} accounts</span>
      </div>

      {/* Summary KPI row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {[
          { label: 'Avg Health Score', value: (filtered.reduce((s, a) => s + a.healthScore, 0) / (filtered.length || 1)).toFixed(0), color: healthColor(filtered.reduce((s, a) => s + a.healthScore, 0) / (filtered.length || 1)) },
          { label: 'Avg Satisfaction', value: (filtered.reduce((s, a) => s + a.satisfactionRating, 0) / (filtered.length || 1)).toFixed(1), color: satColor(filtered.reduce((s, a) => s + a.satisfactionRating, 0) / (filtered.length || 1)) },
          { label: 'Open Tickets', value: String(filtered.reduce((s, a) => s + a.supportTickets.open, 0)), color: tokens.colors.warning },
          { label: 'Outstanding Invoices', value: formatEuro(filtered.reduce((s, a) => s + a.outstandingInvoices, 0)), color: tokens.colors.negative },
        ].map(kpi => (
          <div key={kpi.label} style={{
            background: tokens.colors.surface,
            border: `1px solid ${tokens.colors.borderLight}`,
            boxShadow: tokens.shadows.card,
            overflow: 'hidden',
          }}>
            <div style={{ height: 4, background: kpi.color, width: '100%' }} />
            <div style={{ padding: '10px 12px' }}>
              <div style={{ fontSize: 9, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: tokens.colors.textMuted }}>{kpi.label}</div>
              <div style={{ fontSize: 18, fontWeight: 700, ...numStyle, color: kpi.color, marginTop: 4 }}>{kpi.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Account list + detail split */}
      <div style={{ display: 'grid', gridTemplateColumns: selectedId ? '1fr 1fr' : '1fr', gap: 16 }}>
        {/* Account table */}
        <div style={{
          border: `1px solid ${tokens.colors.borderLight}`,
          boxShadow: tokens.shadows.card, overflow: 'hidden',
        }}>
          <div style={{ height: 4, background: tokens.colors.accent, width: '100%' }} />
          <div style={{ padding: '16px 16px 0' }}>
            <SectionHeader title="Account Directory" subtitle="CRM & ERP overview for all accounts" />
          </div>
          <div style={{ maxHeight: 600, overflow: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: tokens.fonts.ui }}>
              <thead>
                <tr>
                  {['Account', 'Industry', 'Tier', 'Health', 'NPS', 'Satisfaction', 'Contract End'].map(h => (
                    <th key={h} style={{
                      padding: '6px 10px', fontSize: 10, fontWeight: 600,
                      color: tokens.colors.textMuted, textTransform: 'uppercase',
                      letterSpacing: '0.04em', textAlign: h === 'Health' || h === 'NPS' || h === 'Satisfaction' ? 'center' : 'left',
                      borderBottom: `1px solid ${tokens.colors.border}`,
                      background: tokens.colors.surfaceAlt,
                      position: 'sticky' as const, top: 0,
                      fontFamily: tokens.fonts.ui,
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(a => {
                  const isActive = selectedId === a.accountId;
                  const catCfg = a.transition ? CATEGORY_CONFIG[a.transition.category as CategoryKey] : null;
                  return (
                    <tr
                      key={a.accountId}
                      onClick={() => setSelectedId(isActive ? null : a.accountId)}
                      style={{
                        cursor: 'pointer',
                        background: isActive ? withAlpha(tokens.colors.accent, 0.04) : undefined,
                        transition: 'background 100ms',
                      }}
                      onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = tokens.colors.surfaceHover; }}
                      onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = ''; }}
                    >
                      <td style={{ padding: '6px 10px', borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
                        <div style={{ fontSize: 12, fontWeight: 500, color: tokens.colors.textPrimary }}>{a.accountName}</div>
                        {catCfg && (
                          <span style={{
                            fontSize: 8, fontWeight: 600, textTransform: 'uppercase',
                            color: catCfg.color, background: withAlpha(catCfg.color, 0.08),
                            padding: '1px 4px', letterSpacing: '0.03em',
                          }}>
                            {CATEGORY_LABELS[a.transition!.category]}
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '6px 10px', fontSize: 11, borderBottom: `1px solid ${tokens.colors.borderLight}`, color: tokens.colors.textSecondary }}>{a.industry}</td>
                      <td style={{ padding: '6px 10px', fontSize: 10, borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
                        <span style={{
                          fontSize: 9, fontWeight: 600,
                          color: a.accountTier === 'Enterprise' ? tokens.colors.series.blue : a.accountTier === 'Mid-Market' ? tokens.colors.series.teal : tokens.colors.textMuted,
                          background: withAlpha(a.accountTier === 'Enterprise' ? tokens.colors.series.blue : a.accountTier === 'Mid-Market' ? tokens.colors.series.teal : tokens.colors.textMuted, 0.08),
                          padding: '2px 5px', textTransform: 'uppercase',
                        }}>
                          {a.accountTier}
                        </span>
                      </td>
                      <td style={{ padding: '6px 10px', textAlign: 'center', borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
                        <span style={{ ...numStyle, fontSize: 11, fontWeight: 600, color: healthColor(a.healthScore) }}>{a.healthScore}</span>
                      </td>
                      <td style={{ padding: '6px 10px', textAlign: 'center', ...numStyle, fontSize: 11, borderBottom: `1px solid ${tokens.colors.borderLight}`, color: a.npsScore != null ? tokens.colors.textSecondary : tokens.colors.textMuted }}>
                        {a.npsScore ?? '—'}
                      </td>
                      <td style={{ padding: '6px 10px', textAlign: 'center', borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
                        <span style={{ ...numStyle, fontSize: 11, fontWeight: 600, color: satColor(a.satisfactionRating) }}>
                          {a.satisfactionRating.toFixed(1)}
                        </span>
                      </td>
                      <td style={{ padding: '6px 10px', fontSize: 10, borderBottom: `1px solid ${tokens.colors.borderLight}`, color: tokens.colors.textMuted, ...numStyle }}>
                        {a.contractEndDate}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detail panel */}
        {selected && (
          <div style={{
            border: `1px solid ${tokens.colors.borderLight}`,
            boxShadow: tokens.shadows.card, overflow: 'hidden',
          }}>
            <div style={{ height: 4, background: tokens.colors.accent, width: '100%' }} />
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16, maxHeight: 700, overflow: 'auto' }}>
              {/* Account header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: tokens.colors.textPrimary }}>{selected.accountName}</div>
                  <div style={{ fontSize: 11, color: tokens.colors.textMuted, marginTop: 2 }}>{selected.industry} &middot; {selected.accountTier} &middot; {selected.accountId}</div>
                </div>
                {onViewPlan && (
                  <button
                    onClick={() => onViewPlan(selected.accountId)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 4,
                      padding: '4px 10px', fontSize: 10, fontWeight: 600,
                      border: `1px solid ${tokens.colors.accent}`,
                      background: withAlpha(tokens.colors.accent, 0.06),
                      color: tokens.colors.accent,
                      cursor: 'pointer', fontFamily: tokens.fonts.ui,
                      textTransform: 'uppercase', letterSpacing: '0.04em',
                      flexShrink: 0,
                    }}
                  >
                    View Plan
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </button>
                )}
              </div>

              {/* Health & NPS scores */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                <div style={{ background: tokens.colors.surfaceAlt, padding: '8px 12px' }}>
                  <div style={{ fontSize: 9, fontWeight: 600, textTransform: 'uppercase', color: tokens.colors.textMuted }}>Health Score</div>
                  <div style={{ fontSize: 22, fontWeight: 700, ...numStyle, color: healthColor(selected.healthScore), marginTop: 2 }}>{selected.healthScore}</div>
                </div>
                <div style={{ background: tokens.colors.surfaceAlt, padding: '8px 12px' }}>
                  <div style={{ fontSize: 9, fontWeight: 600, textTransform: 'uppercase', color: tokens.colors.textMuted }}>NPS</div>
                  <div style={{ fontSize: 22, fontWeight: 700, ...numStyle, color: selected.npsScore != null ? tokens.colors.textPrimary : tokens.colors.textMuted, marginTop: 2 }}>{selected.npsScore ?? '—'}</div>
                </div>
                <div style={{ background: tokens.colors.surfaceAlt, padding: '8px 12px' }}>
                  <div style={{ fontSize: 9, fontWeight: 600, textTransform: 'uppercase', color: tokens.colors.textMuted }}>Satisfaction</div>
                  <div style={{ fontSize: 22, fontWeight: 700, ...numStyle, color: satColor(selected.satisfactionRating), marginTop: 2 }}>{selected.satisfactionRating.toFixed(1)}</div>
                </div>
              </div>

              {/* CRM section */}
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: tokens.colors.textPrimary, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>CRM Data</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 16px', fontSize: 11 }}>
                  <DetailRow label="Primary Contact" value={`${selected.primaryContact.name} (${selected.primaryContact.role})`} tokens={tokens} />
                  <DetailRow label="Email" value={selected.primaryContact.email} tokens={tokens} />
                  <DetailRow label="Employees" value={selected.employeeCount.toLocaleString()} tokens={tokens} numStyle={numStyle} />
                  <DetailRow label="Revenue" value={`€${selected.annualRevenue}M`} tokens={tokens} numStyle={numStyle} />
                  <DetailRow label="Last Contact" value={selected.lastContactDate} tokens={tokens} numStyle={numStyle} />
                  <DetailRow label="Open Tickets" value={String(selected.supportTickets.open)} tokens={tokens} numStyle={numStyle} color={selected.supportTickets.open > 0 ? tokens.colors.warning : tokens.colors.positive} />
                  <DetailRow label="Closed Tickets" value={String(selected.supportTickets.closed)} tokens={tokens} numStyle={numStyle} />
                  <DetailRow label="Avg Resolution" value={`${selected.supportTickets.avgResolutionDays}d`} tokens={tokens} numStyle={numStyle} />
                </div>
              </div>

              {/* ERP section */}
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: tokens.colors.textPrimary, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>ERP Data</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 16px', fontSize: 11 }}>
                  <DetailRow label="Contract Value" value={formatEuro(selected.totalContractValue)} tokens={tokens} numStyle={numStyle} />
                  <DetailRow label="Payment Terms" value={selected.paymentTerms} tokens={tokens} />
                  <DetailRow label="Outstanding" value={formatEuro(selected.outstandingInvoices)} tokens={tokens} numStyle={numStyle} color={selected.outstandingInvoices > 0 ? tokens.colors.negative : tokens.colors.positive} />
                  <DetailRow label="Credit Limit" value={formatEuro(selected.creditLimit)} tokens={tokens} numStyle={numStyle} />
                  <DetailRow label="Last Payment" value={selected.lastPaymentDate} tokens={tokens} numStyle={numStyle} />
                  <DetailRow label="Billing" value={selected.billingFrequency} tokens={tokens} />
                </div>
              </div>

              {/* Contract & Modules */}
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, color: tokens.colors.textPrimary, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Contract & Modules</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 16px', fontSize: 11, marginBottom: 10 }}>
                  <DetailRow label="Onboarding" value={selected.onboardingDate} tokens={tokens} numStyle={numStyle} />
                  <DetailRow label="Contract" value={`${selected.contractStartDate} → ${selected.contractEndDate}`} tokens={tokens} numStyle={numStyle} />
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {selected.modules.map(m => (
                    <span key={m} style={{
                      fontSize: 9, fontWeight: 500, padding: '2px 6px',
                      background: withAlpha(tokens.colors.series.teal, 0.08),
                      color: tokens.colors.series.teal,
                    }}>
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function DetailRow({ label, value, tokens, numStyle, color }: {
  label: string; value: string; tokens: any; numStyle?: React.CSSProperties; color?: string;
}) {
  return (
    <>
      <span style={{ color: tokens.colors.textMuted, fontWeight: 500 }}>{label}</span>
      <span style={{ color: color ?? tokens.colors.textPrimary, fontWeight: 500, ...numStyle }}>{value}</span>
    </>
  );
}

// (FlatDeal and DealsTable removed — replaced by RevoGrid in DataExplorer)
