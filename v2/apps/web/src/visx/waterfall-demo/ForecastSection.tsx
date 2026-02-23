import React, { useState, useMemo, useCallback } from 'react';
import { useTheme } from '@core/theme';
import { withAlpha } from '@core/theme/tokens';
import { WaterfallChart } from './WaterfallChart';
import { MultiSelect } from './MultiSelect';
import type { PipelineDeal, RenewalAccount, WaterfallStep } from './types';
import { useForecastData, useDataset } from './useDbData';
import { buildDataset, PERIOD_YEAR } from './computations';

// ---------------------------------------------------------------------------
// SectionHeader — reusable card title/subtitle (Phase 4)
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

function IconUserPlus({ style }: { style?: React.CSSProperties }) {
  return (
    <svg style={style} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><line x1="20" y1="8" x2="20" y2="14" /><line x1="23" y1="11" x2="17" y2="11" />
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

function IconShield({ style }: { style?: React.CSSProperties }) {
  return (
    <svg style={style} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function IconDollar({ style }: { style?: React.CSSProperties }) {
  return (
    <svg style={style} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}

function IconTarget({ style }: { style?: React.CSSProperties }) {
  return (
    <svg style={style} width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" />
    </svg>
  );
}

function IconHand({ style }: { style?: React.CSSProperties }) {
  return (
    <svg style={style} width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 11V6a2 2 0 0 0-4 0v5" /><path d="M14 10V4a2 2 0 0 0-4 0v6" /><path d="M10 10.5V6a2 2 0 0 0-4 0v8" /><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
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

function IconChevronDown({ style }: { style?: React.CSSProperties }) {
  return (
    <svg style={style} width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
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
// Types
// ---------------------------------------------------------------------------

type ForecastCategory = 'newBusiness' | 'expansion' | 'renewalRisk';

const STEP_TO_CATEGORY: Record<string, ForecastCategory | undefined> = {
  'New Business': 'newBusiness',
  'Expansion': 'expansion',
  'Renewals': 'renewalRisk',
};

// ---------------------------------------------------------------------------
// Format helpers
// ---------------------------------------------------------------------------

function formatEuro(value: number): string {
  return `€${Math.abs(value).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

function formatEuroSigned(value: number): string {
  if (value > 0) return `+${formatEuro(value)}`;
  if (value < 0) return `-${formatEuro(value)}`;
  return formatEuro(value);
}

// ---------------------------------------------------------------------------
// Date helpers + preset calculations (Phase 5)
// ---------------------------------------------------------------------------

const FORECAST_PRESETS = ['Next 12M', 'Next Quarter', 'DTG', 'Next Month'] as const;
type ForecastPreset = (typeof FORECAST_PRESETS)[number];

function getPresetDate(preset: ForecastPreset): string {
  const now = new Date();
  switch (preset) {
    case 'Next 12M': {
      const d = new Date(now);
      d.setMonth(d.getMonth() + 12);
      return d.toISOString().split('T')[0];
    }
    case 'Next Quarter': {
      const currentQ = Math.floor(now.getMonth() / 3);
      const nextQEnd = new Date(now.getFullYear(), (currentQ + 2) * 3, 0);
      return nextQEnd.toISOString().split('T')[0];
    }
    case 'DTG': {
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return endOfMonth.toISOString().split('T')[0];
    }
    case 'Next Month': {
      const endOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 2, 0);
      return endOfNextMonth.toISOString().split('T')[0];
    }
  }
}

function getTodayStr(): string {
  return new Date().toISOString().split('T')[0];
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ForecastSection({ onViewPlan }: { onViewPlan?: (accountId: string) => void } = {}) {
  const { tokens } = useTheme();
  const { data: forecastData, loading: forecastLoading, error: forecastError } = useForecastData();
  const { accounts: dbAccounts } = useDataset();
  const data = forecastData;

  // Filters
  const [filterKam, setFilterKam] = useState<string[]>([]);
  const [filterCountry, setFilterCountry] = useState<string[]>([]);

  // Date range with presets (Phase 5)
  const [forecastPreset, setForecastPreset] = useState<ForecastPreset>('Next 12M');
  const [forecastTo, setForecastTo] = useState(() => getPresetDate('Next 12M'));
  const forecastFrom = getTodayStr();

  const handlePresetClick = useCallback((preset: ForecastPreset) => {
    setForecastPreset(preset);
    setForecastTo(getPresetDate(preset));
  }, []);

  // Drill-down
  const [selectedCategory, setSelectedCategory] = useState<ForecastCategory | null>(null);
  const [sortField, setSortField] = useState('ventas');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  // Inline expansion (Phase 10)
  const [expandedRenewalId, setExpandedRenewalId] = useState<string | null>(null);

  // Slider adjustments
  const [newBusinessMultiplier, setNewBusinessMultiplier] = useState<number | null>(null);
  const [expansionMultiplier, setExpansionMultiplier] = useState<number | null>(null);
  const [renewalNoRenewRate, setRenewalNoRenewRate] = useState<number | null>(null);
  const [renewalIncrementRate, setRenewalIncrementRate] = useState<number | null>(null);
  const [sliderTarget, setSliderTarget] = useState<ForecastCategory | null>(null);

  const effNewBizMul = newBusinessMultiplier ?? 1;
  const effExpMul = expansionMultiplier ?? 1;
  const effNoRenewRate = renewalNoRenewRate ?? (data?.historicalRates.renewalNoRenewRate ?? 12);
  const effIncrementRate = renewalIncrementRate ?? (data?.historicalRates.renewalIncrementRate ?? 5);

  // Tabular nums style (Phase 3)
  const numStyle: React.CSSProperties = {
    fontFamily: tokens.fonts.ui,
    fontVariantNumeric: 'tabular-nums',
  };

  // Category config from tokens
  const CATEGORY_CONFIG = useMemo<Record<ForecastCategory, {
    label: string;
    icon: React.FC<{ style?: React.CSSProperties }>;
    color: string;
  }>>(() => ({
    newBusiness: { label: 'New Business', icon: IconUserPlus, color: tokens.colors.positive },
    expansion: { label: 'Expansion', icon: IconTrendingUp, color: tokens.colors.series.green },
    renewalRisk: { label: 'Renewals', icon: IconShield, color: tokens.colors.warning },
  }), [tokens]);

  const RENEWAL_STATUS_CONFIG = useMemo<Record<string, { label: string; color: string }>>(() => ({
    lost: { label: 'Lost', color: tokens.colors.negative },
    open: { label: 'In Progress', color: tokens.colors.series.teal },
    won: { label: 'Won', color: tokens.colors.positive },
    no_deal: { label: 'No Deal', color: tokens.colors.textMuted },
  }), [tokens]);

  // Apply filters + date range
  const filteredPipeline = useMemo(() => {
    if (!data) return { newBusiness: [], expansion: [] };
    const filterDeals = (deals: PipelineDeal[]) =>
      deals.filter(d =>
        (filterKam.length === 0 || filterKam.includes(d.kamOwner)) &&
        (filterCountry.length === 0 || filterCountry.includes(d.country)) &&
        d.closingDate <= forecastTo,
      );
    return {
      newBusiness: filterDeals(data.pipeline.newBusiness),
      expansion: filterDeals(data.pipeline.expansion),
    };
  }, [data, filterKam, filterCountry, forecastTo]);

  const filteredRenewals = useMemo(() => {
    if (!data) return [];
    return data.renewalAccounts.filter(a =>
      (filterKam.length === 0 || filterKam.includes(a.kamOwner)) &&
      (filterCountry.length === 0 || filterCountry.includes(a.country)) &&
      a.contractEndDate <= forecastTo,
    );
  }, [data, filterKam, filterCountry, forecastTo]);

  // Derive current ventas and account count from historic data, filtered at account level
  const { filteredCurrentVentas, filteredAccountCount } = useMemo(() => {
    if (!data) return { filteredCurrentVentas: 0, filteredAccountCount: 0 };
    if (filterKam.length === 0 && filterCountry.length === 0) {
      return {
        filteredCurrentVentas: data.currentVentas,
        filteredAccountCount: data.currentAccountCount,
      };
    }
    let accounts = dbAccounts;
    if (filterKam.length > 0) accounts = accounts.filter(a => filterKam.includes(a.kamOwner));
    if (filterCountry.length > 0) accounts = accounts.filter(a => filterCountry.includes(a.country));
    const ds = buildDataset(accounts, PERIOD_YEAR.start, PERIOD_YEAR.end);
    return {
      filteredCurrentVentas: ds.endingVentas,
      filteredAccountCount: ds.endingCount,
    };
  }, [data, filterKam, filterCountry, dbAccounts]);

  const resolveRenewalProb = (status: string, _prob: number) => {
    if (status === 'won') return 100;
    if (status === 'lost') return 0;
    return Math.min(100, Math.max(0, 100 - effNoRenewRate));
  };

  // Calculate waterfall
  const { waterfallSteps, categoryVentas, categoryCounts, netRenewalImpact } = useMemo(() => {
    const calcPipelineVentas = (deals: PipelineDeal[]) =>
      deals.reduce((sum, d) => sum + d.ventas * Math.min(d.probability / 100, 1.0), 0);

    const newBizVentas = Math.round(calcPipelineVentas(filteredPipeline.newBusiness) * effNewBizMul);
    const expVentas = Math.round(filteredPipeline.expansion.reduce(
      (s, d) => s + d.ventas * (Math.min(d.probability, 100) / 100) * effExpMul, 0));

    let renewalExpected = 0;
    let renewalCurrentVentas = 0;
    for (const a of filteredRenewals) {
      const prob = resolveRenewalProb(a.renewalStatus, a.renewalProbability);
      renewalExpected += a.ventas * (prob / 100) * (1 + effIncrementRate / 100);
      renewalCurrentVentas += a.ventas;
    }
    const net = Math.round(renewalExpected) - renewalCurrentVentas;

    const catVentas: Record<ForecastCategory, number> = {
      newBusiness: newBizVentas,
      expansion: expVentas,
      renewalRisk: Math.round(Math.abs(net)),
    };
    const catCounts: Record<ForecastCategory, number> = {
      newBusiness: filteredPipeline.newBusiness.length,
      expansion: filteredPipeline.expansion.length,
      renewalRisk: filteredRenewals.length,
    };

    const forecastedVentas = filteredCurrentVentas + newBizVentas + expVentas + Math.round(net);

    const steps: WaterfallStep[] = [
      { name: 'Ventas actuales', value: filteredCurrentVentas, type: 'total' },
      { name: 'New Business', value: newBizVentas, type: 'increase' },
      { name: 'Expansion', value: expVentas, type: 'increase' },
      { name: 'Renewals', value: Math.round(net), type: net >= 0 ? 'increase' : 'decrease' },
      { name: 'Ventas previstas', value: Math.round(forecastedVentas), type: 'total' },
    ];

    return { waterfallSteps: steps, categoryVentas: catVentas, categoryCounts: catCounts, netRenewalImpact: Math.round(net) };
  }, [filteredPipeline, filteredRenewals, filteredCurrentVentas, effNewBizMul, effExpMul, effIncrementRate, effNoRenewRate]);

  // Drill-down rows
  const drillDownRows = useMemo(() => {
    if (!selectedCategory) return [];

    if (selectedCategory === 'newBusiness' || selectedCategory === 'expansion') {
      const deals = selectedCategory === 'newBusiness' ? filteredPipeline.newBusiness : filteredPipeline.expansion;
      const rows = deals.map(d => ({ ...d, weightedVentas: d.ventas * (Math.min(d.probability, 100) / 100) }));
      return rows.sort((a: any, b: any) => {
        const mul = sortDir === 'asc' ? 1 : -1;
        if (sortField === 'accountName') return mul * a.accountName.localeCompare(b.accountName);
        if (sortField === 'stage') return mul * a.stage.localeCompare(b.stage);
        if (sortField === 'probability') return mul * (a.probability - b.probability);
        if (sortField === 'closingDate') return mul * a.closingDate.localeCompare(b.closingDate);
        return mul * (a.ventas - b.ventas);
      });
    }

    if (selectedCategory === 'renewalRisk') {
      return filteredRenewals.map(a => {
        const prob = resolveRenewalProb(a.renewalStatus, a.renewalProbability);
        const expected = a.ventas * (prob / 100) * (1 + effIncrementRate / 100);
        const netImpact = expected - a.ventas;
        return { ...a, effectiveProb: prob, netImpact: Math.round(netImpact), dealStage: a.renewalDeal?.stage ?? 'No Deal' };
      }).sort((a: any, b: any) => {
        const mul = sortDir === 'asc' ? 1 : -1;
        if (sortField === 'accountName') return mul * a.accountName.localeCompare(b.accountName);
        if (sortField === 'renewalStatus') return mul * a.renewalStatus.localeCompare(b.renewalStatus);
        return mul * (a.ventas - b.ventas);
      });
    }
    return [];
  }, [selectedCategory, filteredPipeline, filteredRenewals, sortField, sortDir, effIncrementRate, effNoRenewRate]);

  // Kanban columns for new business
  const kanbanColumns = useMemo(() => {
    const deals = filteredPipeline.newBusiness;
    const stageMap = new Map<string, { deals: (PipelineDeal & { weightedVentas: number })[]; totalVentas: number; weightedVentas: number }>();
    for (const d of deals) {
      const entry = stageMap.get(d.stage) ?? { deals: [], totalVentas: 0, weightedVentas: 0 };
      const weighted = d.ventas * Math.min(d.probability / 100, 1.0);
      entry.deals.push({ ...d, weightedVentas: weighted });
      entry.totalVentas += d.ventas;
      entry.weightedVentas += weighted;
      stageMap.set(d.stage, entry);
    }
    return Array.from(stageMap.entries())
      .sort((a, b) => b[1].weightedVentas - a[1].weightedVentas)
      .map(([stage, info]) => ({
        stage,
        count: info.deals.length,
        totalVentas: info.totalVentas,
        weightedVentas: info.weightedVentas,
        deals: info.deals.sort((a, b) => b.probability - a.probability),
      }));
  }, [filteredPipeline.newBusiness]);

  const handleCardClick = (cat: ForecastCategory) => {
    setSelectedCategory(prev => prev === cat ? null : cat);
    setSortField('ventas');
    setSortDir('desc');
    setExpandedRenewalId(null);
  };

  const handleBarClick = useCallback((stepName: string) => {
    const cat = STEP_TO_CATEGORY[stepName];
    if (cat) setSelectedCategory(prev => prev === cat ? null : cat);
  }, []);

  const handleSort = (field: string) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('desc'); }
  };

  const SortIcon = ({ field }: { field: string }) =>
    sortField === field ? (
      <IconChevronDown style={{ display: 'inline', transform: sortDir === 'asc' ? 'rotate(180deg)' : undefined, transition: 'transform 150ms' }} />
    ) : null;

  const dateInputStyle: React.CSSProperties = {
    padding: '4px 8px',
    border: `1px solid ${tokens.colors.border}`,
    background: tokens.colors.surface,
    fontSize: 11,
    color: tokens.colors.textPrimary,
    ...numStyle,
    outline: 'none',
    borderRadius: 0,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, fontFamily: tokens.fonts.ui }}>
      {forecastLoading ? (
        <div style={{ padding: 40, textAlign: 'center', color: tokens.colors.textMuted, fontSize: 12 }}>Loading forecast data...</div>
      ) : forecastError ? (
        <div style={{ padding: 24, textAlign: 'center', color: tokens.colors.negative, fontSize: 12, border: `1px solid ${tokens.colors.borderLight}`, background: tokens.colors.surface }}>
          Failed to load forecast data: {forecastError}
        </div>
      ) : !data ? null : (
      <>

      {/* Filter bar — preset buttons + multi-selects + date range (Phase 5 + 8) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        {/* Preset time buttons (Phase 5) */}
        <div style={{
          display: 'flex',
          border: `1px solid ${tokens.colors.border}`,
          overflow: 'hidden',
        }}>
          {FORECAST_PRESETS.map(p => (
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
                background: forecastPreset === p ? tokens.colors.textPrimary : tokens.colors.surface,
                color: forecastPreset === p ? tokens.colors.surface : tokens.colors.textSecondary,
                fontFamily: tokens.fonts.ui,
              }}
            >
              {p}
            </button>
          ))}
        </div>

        <MultiSelect
          label="KAMs"
          options={data?.filters.kams ?? []}
          selected={filterKam}
          onChange={(sel) => { setFilterKam(sel); setSelectedCategory(null); }}
          icon={<IconFilter style={{ color: tokens.colors.textMuted }} />}
        />
        <MultiSelect
          label="Countries"
          options={data?.filters.countries ?? []}
          selected={filterCountry}
          onChange={(sel) => { setFilterCountry(sel); setSelectedCategory(null); }}
          icon={<IconFilter style={{ color: tokens.colors.textMuted }} />}
        />

        {(filterKam.length > 0 || filterCountry.length > 0) && (
          <button
            onClick={() => { setFilterKam([]); setFilterCountry([]); }}
            style={{ fontSize: 10, color: tokens.colors.textSecondary, background: 'none', border: 'none', cursor: 'pointer', fontFamily: tokens.fonts.ui }}
          >
            Clear filters
          </button>
        )}

        <div style={{ flex: 1 }} />

        {/* Date range inputs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontWeight: 500, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.05em', color: tokens.colors.textMuted }}>From</span>
          <span style={{
            padding: '4px 8px',
            background: tokens.colors.surfaceAlt,
            border: `1px solid ${tokens.colors.border}`,
            fontSize: 11,
            color: tokens.colors.textSecondary,
            ...numStyle,
          }}>
            {forecastFrom}
          </span>
          <span style={{ fontWeight: 500, fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.05em', color: tokens.colors.textMuted }}>To</span>
          <input
            type="date"
            value={forecastTo}
            onChange={e => { setForecastTo(e.target.value); setForecastPreset(null as any); }}
            style={dateInputStyle}
          />
        </div>
      </div>

      {/* Waterfall chart (Phase 4 — SectionHeader) */}
      <div style={{
        border: `1px solid ${tokens.colors.borderLight}`,
        background: tokens.colors.surface,
        boxShadow: tokens.shadows.card,
        overflow: 'hidden',
      }}>
        <div style={{ height: 4, background: tokens.colors.accent, width: '100%' }} />
        <div style={{ padding: 16 }}>
          <SectionHeader title="Pipeline Forecast" subtitle="Ventas previstas por fase de negocio" />
          <WaterfallChart steps={waterfallSteps} onBarClick={handleBarClick} />
        </div>
      </div>

      {/* Category cards */}
      <div style={{ display: 'flex', gap: 12 }}>
        {waterfallSteps.map(step => {
          const catKey = STEP_TO_CATEGORY[step.name];

          if (!catKey) {
            // Total card (Ventas actuales / Ventas previstas)
            const isForecasted = step.name === 'Ventas previstas';
            return (
              <div key={step.name} style={{
                flex: 1, minWidth: 0, background: tokens.colors.surface,
                border: `1px solid ${tokens.colors.borderLight}`,
                boxShadow: tokens.shadows.card,
                display: 'flex', flexDirection: 'column', overflow: 'hidden',
              }}>
                <div style={{ height: 4, background: tokens.colors.accent, width: '100%' }} />
                <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 68 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    {isForecasted
                      ? <IconTarget style={{ color: tokens.colors.textMuted }} />
                      : <IconDollar style={{ color: tokens.colors.textMuted }} />}
                    <span style={{ fontSize: 9, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: tokens.colors.textMuted }}>{step.name}</span>
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: tokens.colors.textPrimary, ...numStyle }}>
                    {formatEuro(step.value)}
                  </div>
                  {isForecasted ? (
                    <div style={{
                      fontSize: 10, ...numStyle, fontWeight: 500,
                      color: step.value >= filteredCurrentVentas ? tokens.colors.positive : tokens.colors.negative,
                    }}>
                      {formatEuroSigned(step.value - filteredCurrentVentas)}
                    </div>
                  ) : (
                    <div style={{ fontSize: 10, color: tokens.colors.textMuted }}>{filteredAccountCount} accounts</div>
                  )}
                </div>
              </div>
            );
          }

          const cfg = CATEGORY_CONFIG[catKey];
          const Icon = cfg.icon;
          const isSelected = selectedCategory === catKey;
          const catVentasValue = categoryVentas[catKey] ?? 0;
          const catCount = categoryCounts[catKey] ?? 0;
          const isRenewal = catKey === 'renewalRisk';
          const displaySign = isRenewal ? (netRenewalImpact >= 0 ? '+' : '-') : '+';
          const displayColor = isRenewal ? (netRenewalImpact >= 0 ? tokens.colors.positive : tokens.colors.warning) : cfg.color;

          return (
            <button
              key={step.name}
              onClick={() => handleCardClick(catKey)}
              style={{
                flex: 1, minWidth: 0, background: tokens.colors.surface,
                padding: 0, cursor: 'pointer', textAlign: 'left',
                display: 'flex', flexDirection: 'column',
                transition: 'all 100ms', fontFamily: tokens.fonts.ui,
                border: `1px solid ${isSelected ? cfg.color : tokens.colors.borderLight}`,
                boxShadow: isSelected ? `0 0 0 1px ${cfg.color}` : tokens.shadows.card,
                overflow: 'hidden',
              }}
            >
              <div style={{ height: 4, background: cfg.color, width: '100%' }} />
              <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 68 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Icon style={{ color: cfg.color }} />
                  <span style={{ fontSize: 9, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: cfg.color }}>{cfg.label}</span>
                  <div style={{ flex: 1 }} />
                  <span
                    onClick={(e) => { e.stopPropagation(); setSliderTarget(catKey); }}
                    style={{ cursor: 'pointer', padding: 2 }}
                  >
                    <IconHand style={{ color: tokens.colors.textMuted }} />
                  </span>
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: tokens.colors.textPrimary, ...numStyle }}>{catCount > 0 ? catCount : '—'}</div>
                <div style={{ fontSize: 10, ...numStyle, fontWeight: 500, color: displayColor }}>
                  {displaySign}{formatEuro(isRenewal ? Math.abs(netRenewalImpact) : catVentasValue)}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Drill-down: New Business Kanban (Phase 4 — SectionHeader) */}
      {selectedCategory === 'newBusiness' && kanbanColumns.length > 0 && (
        <DrillDownContainer
          label="New Business" color={tokens.colors.positive}
          icon={<IconUserPlus style={{ color: tokens.colors.positive }} />}
          subtitle={`${kanbanColumns.reduce((s, c) => s + c.count, 0)} deals`}
          onClose={() => setSelectedCategory(null)}
          tokens={tokens}
          sectionTitle="Pipeline Board"
          sectionSubtitle="Deals organized by stage"
        >
          {/* Summary bar */}
          <div style={{ padding: '6px 16px', background: tokens.colors.surfaceAlt, borderBottom: `1px solid ${tokens.colors.border}`, display: 'flex', alignItems: 'center', gap: 12, fontSize: 10 }}>
            <span style={{ fontWeight: 500, color: tokens.colors.textMuted }}>Total Ventas:</span>
            <span style={{ ...numStyle, fontWeight: 600, color: tokens.colors.textSecondary }}>
              {formatEuro(kanbanColumns.reduce((s, c) => s + c.totalVentas, 0))}
            </span>
            <span style={{ fontWeight: 500, color: tokens.colors.textMuted, marginLeft: 8 }}>Weighted:</span>
            <span style={{ ...numStyle, fontWeight: 700, color: tokens.colors.positive }}>
              {formatEuro(kanbanColumns.reduce((s, c) => s + c.weightedVentas, 0))}
            </span>
          </div>
          {/* Kanban board */}
          <div style={{ display: 'flex', gap: 8, padding: 12, overflowX: 'auto' }}>
            {kanbanColumns.map(col => (
              <div key={col.stage} style={{ flexShrink: 0, width: 240, background: tokens.colors.bg, border: `1px solid ${tokens.colors.borderLight}`, boxShadow: tokens.shadows.card, overflow: 'hidden' }}>
                <div style={{ height: 3, background: tokens.colors.positive, width: '100%' }} />
                <div style={{ padding: '6px 10px', borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
                    <span style={{ fontSize: 11, fontWeight: 600, color: tokens.colors.textPrimary }}>{col.stage}</span>
                    <span style={{ fontSize: 9, fontWeight: 700, ...numStyle, color: tokens.colors.textMuted }}>{col.count}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10 }}>
                    <span style={{ color: tokens.colors.textMuted }}>{formatEuro(col.totalVentas)}</span>
                    <span style={{ color: tokens.colors.textMuted }}>&rarr;</span>
                    <span style={{ ...numStyle, fontWeight: 600, color: tokens.colors.positive }}>{formatEuro(col.weightedVentas)}</span>
                  </div>
                </div>
                <div style={{ padding: 6, display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 320, overflowY: 'auto' }}>
                  {col.deals.map(d => (
                    <div key={d.id} style={{ background: tokens.colors.surface, border: `1px solid ${tokens.colors.borderLight}`, padding: 8 }}>
                      <div style={{ fontSize: 11, fontWeight: 500, color: tokens.colors.textPrimary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.dealName}</div>
                      {d.accountName && <div style={{ fontSize: 10, color: onViewPlan ? tokens.colors.series.teal : tokens.colors.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', marginTop: 1, cursor: onViewPlan ? 'pointer' : undefined }} onClick={onViewPlan ? (e) => { e.stopPropagation(); onViewPlan(d.accountId); } : undefined}>{d.accountName}</div>}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
                        <span style={{ fontSize: 11, ...numStyle, fontWeight: 600, color: tokens.colors.textSecondary }}>{formatEuro(d.ventas)}</span>
                        <span style={{
                          fontSize: 10, ...numStyle, fontWeight: 700,
                          color: d.probability >= 70 ? tokens.colors.positive : d.probability >= 40 ? tokens.colors.warning : tokens.colors.negative,
                        }}>{d.probability}%</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: 9, color: tokens.colors.textMuted }}>
                        <span>{d.closingDate}</span>
                        <span style={{ ...numStyle, fontWeight: 600, color: tokens.colors.positive }}>{formatEuro(d.weightedVentas)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </DrillDownContainer>
      )}

      {/* Drill-down: Expansion table (Phase 4 — SectionHeader) */}
      {selectedCategory === 'expansion' && drillDownRows.length > 0 && (
        <DrillDownContainer
          label="Expansion" color={tokens.colors.series.green}
          icon={<IconTrendingUp style={{ color: tokens.colors.series.green }} />}
          subtitle={`${drillDownRows.length} deals`}
          onClose={() => setSelectedCategory(null)}
          tokens={tokens}
          sectionTitle="Deal Pipeline"
          sectionSubtitle="All active opportunities"
        >
          <div style={{ maxHeight: 400, overflow: 'auto' }}>
            <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse', fontFamily: tokens.fonts.ui }}>
              <thead>
                <tr style={{ background: tokens.colors.surfaceAlt, position: 'sticky', top: 0 }}>
                  <Th onClick={() => handleSort('accountName')} tokens={tokens}>Deal / Account <SortIcon field="accountName" /></Th>
                  <Th onClick={() => handleSort('stage')} tokens={tokens}>Stage <SortIcon field="stage" /></Th>
                  <Th align="right" onClick={() => handleSort('ventas')} tokens={tokens}>Ventas <SortIcon field="ventas" /></Th>
                  <Th align="right" onClick={() => handleSort('probability')} tokens={tokens}>Prob. <SortIcon field="probability" /></Th>
                  <Th align="right" tokens={tokens}>Weighted</Th>
                  <Th onClick={() => handleSort('closingDate')} tokens={tokens}>Close Date <SortIcon field="closingDate" /></Th>
                </tr>
              </thead>
              <tbody>
                {(drillDownRows as any[]).map((d, i) => (
                  <tr key={i} style={{ borderTop: `1px solid ${tokens.colors.borderLight}` }}>
                    <td style={{ padding: '6px 12px' }}>
                      <div style={{ fontWeight: 500, color: tokens.colors.textPrimary }}>{d.dealName}</div>
                      {d.accountName && <div style={{ fontSize: 10, color: onViewPlan ? tokens.colors.series.teal : tokens.colors.textMuted, cursor: onViewPlan ? 'pointer' : undefined }} onClick={onViewPlan ? (e) => { e.stopPropagation(); onViewPlan(d.accountId); } : undefined}>{d.accountName}</div>}
                    </td>
                    <td style={{ padding: '6px 10px' }}>
                      <span style={{ fontSize: 10, fontWeight: 500, color: tokens.colors.textSecondary }}>{d.stage}</span>
                    </td>
                    <td style={{ padding: '6px 10px', textAlign: 'right', ...numStyle, color: tokens.colors.textSecondary }}>{formatEuro(d.ventas)}</td>
                    <td style={{ padding: '6px 10px', textAlign: 'right', ...numStyle, color: tokens.colors.textSecondary }}>{d.probability}%</td>
                    <td style={{ padding: '6px 10px', textAlign: 'right', ...numStyle, fontWeight: 600, color: tokens.colors.positive }}>{formatEuro(d.weightedVentas)}</td>
                    <td style={{ padding: '6px 10px', color: tokens.colors.textMuted }}>{d.closingDate}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: tokens.colors.surfaceAlt, borderTop: `1px solid ${tokens.colors.border}` }}>
                  <td style={{ padding: '6px 12px', fontWeight: 600, color: tokens.colors.textPrimary }} colSpan={2}>Total ({drillDownRows.length})</td>
                  <td style={{ padding: '6px 10px', textAlign: 'right', ...numStyle, fontWeight: 600, color: tokens.colors.textSecondary }}>
                    {formatEuro((drillDownRows as any[]).reduce((s, d) => s + d.ventas, 0))}
                  </td>
                  <td />
                  <td style={{ padding: '6px 10px', textAlign: 'right', ...numStyle, fontWeight: 700, color: tokens.colors.positive }}>
                    {formatEuro((drillDownRows as any[]).reduce((s, d) => s + d.weightedVentas, 0))}
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        </DrillDownContainer>
      )}

      {/* Drill-down: Renewals table with inline expansion (Phase 4 + 10) */}
      {selectedCategory === 'renewalRisk' && drillDownRows.length > 0 && (
        <DrillDownContainer
          label="Renewals" color={tokens.colors.warning}
          icon={<IconShield style={{ color: tokens.colors.warning }} />}
          subtitle={`${drillDownRows.length} accounts`}
          onClose={() => setSelectedCategory(null)}
          tokens={tokens}
          sectionTitle="Upcoming Renewals"
          sectionSubtitle="Contract renewal schedule"
        >
          <div style={{ maxHeight: 500, overflow: 'auto' }}>
            <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse', fontFamily: tokens.fonts.ui }}>
              <thead>
                <tr style={{ background: tokens.colors.surfaceAlt, position: 'sticky', top: 0 }}>
                  <Th tokens={tokens} style={{ width: 28 }}>&nbsp;</Th>
                  <Th onClick={() => handleSort('accountName')} tokens={tokens}>Account <SortIcon field="accountName" /></Th>
                  <Th align="center" onClick={() => handleSort('renewalStatus')} tokens={tokens}>Status <SortIcon field="renewalStatus" /></Th>
                  <Th align="right" onClick={() => handleSort('ventas')} tokens={tokens}>Ventas <SortIcon field="ventas" /></Th>
                  <Th align="right" tokens={tokens}>Prob.</Th>
                  <Th tokens={tokens}>Contract End</Th>
                  <Th tokens={tokens}>KAM</Th>
                  <Th align="right" tokens={tokens}>Impact</Th>
                </tr>
              </thead>
              <tbody>
                {(drillDownRows as any[]).map((a, i) => {
                  const statusCfg = RENEWAL_STATUS_CONFIG[a.renewalStatus] ?? RENEWAL_STATUS_CONFIG.no_deal;
                  const isExpanded = expandedRenewalId === a.accountId;
                  const hasDeals = a.deals && a.deals.length > 0;
                  return (
                    <React.Fragment key={i}>
                      <tr
                        style={{
                          borderTop: `1px solid ${tokens.colors.borderLight}`,
                          background: a.renewalStatus === 'lost' ? withAlpha(tokens.colors.negative, 0.03) : isExpanded ? withAlpha(tokens.colors.warning, 0.04) : undefined,
                          cursor: hasDeals ? 'pointer' : 'default',
                          transition: 'background 100ms',
                        }}
                        onClick={() => hasDeals && setExpandedRenewalId(isExpanded ? null : a.accountId)}
                        onMouseEnter={e => { if (!isExpanded && hasDeals) e.currentTarget.style.background = tokens.colors.surfaceHover; }}
                        onMouseLeave={e => { if (!isExpanded) e.currentTarget.style.background = a.renewalStatus === 'lost' ? withAlpha(tokens.colors.negative, 0.03) : ''; }}
                      >
                        <td style={{ padding: '6px 8px', borderBottom: isExpanded ? 'none' : `1px solid ${tokens.colors.borderLight}`, textAlign: 'center' }}>
                          {hasDeals && (
                            <IconChevronRight style={{
                              color: tokens.colors.textMuted,
                              transition: 'transform 200ms',
                              transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                            }} />
                          )}
                        </td>
                        <td style={{ padding: '6px 12px', borderBottom: isExpanded ? 'none' : `1px solid ${tokens.colors.borderLight}` }}>
                          <div style={{ fontWeight: 500, color: onViewPlan ? tokens.colors.series.teal : tokens.colors.textPrimary, cursor: onViewPlan ? 'pointer' : undefined }} onClick={onViewPlan ? (e) => { e.stopPropagation(); onViewPlan(a.accountId); } : undefined}>{a.accountName}</div>
                          {a.renewalDeal && <div style={{ fontSize: 10, color: tokens.colors.textMuted }}>{a.renewalDeal.dealName}</div>}
                        </td>
                        <td style={{ padding: '6px 10px', textAlign: 'center', borderBottom: isExpanded ? 'none' : `1px solid ${tokens.colors.borderLight}` }}>
                          <span style={{ fontSize: 10, fontWeight: 600, color: statusCfg.color }}>
                            {statusCfg.label}
                          </span>
                        </td>
                        <td style={{ padding: '6px 10px', textAlign: 'right', ...numStyle, borderBottom: isExpanded ? 'none' : `1px solid ${tokens.colors.borderLight}`, color: tokens.colors.textSecondary }}>{formatEuro(a.ventas)}</td>
                        <td style={{ padding: '6px 10px', textAlign: 'right', ...numStyle, borderBottom: isExpanded ? 'none' : `1px solid ${tokens.colors.borderLight}`, color: a.renewalStatus === 'lost' ? tokens.colors.negative : a.renewalStatus === 'won' ? tokens.colors.positive : tokens.colors.textSecondary }}>
                          {a.renewalStatus === 'lost' ? '0%' : a.renewalStatus === 'won' ? '100%' : `${Math.round(a.effectiveProb)}%`}
                        </td>
                        <td style={{ padding: '6px 10px', borderBottom: isExpanded ? 'none' : `1px solid ${tokens.colors.borderLight}`, color: tokens.colors.textMuted }}>{a.contractEndDate}</td>
                        <td style={{ padding: '6px 10px', borderBottom: isExpanded ? 'none' : `1px solid ${tokens.colors.borderLight}`, color: tokens.colors.textMuted }}>{a.kamOwner}</td>
                        <td style={{ padding: '6px 12px', textAlign: 'right', ...numStyle, fontWeight: 600, borderBottom: isExpanded ? 'none' : `1px solid ${tokens.colors.borderLight}`, color: a.netImpact >= 0 ? tokens.colors.positive : tokens.colors.negative }}>
                          {formatEuroSigned(a.netImpact)}
                        </td>
                      </tr>
                      {/* Expanded deals (Phase 10) */}
                      {isExpanded && hasDeals && (
                        <tr>
                          <td colSpan={8} style={{ padding: 0, borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
                            <div style={{
                              background: withAlpha(tokens.colors.warning, 0.03),
                              padding: '8px 16px 8px 42px',
                            }}>
                              <div style={{ fontSize: 10, fontWeight: 600, color: tokens.colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>
                                Deals ({a.deals.length})
                              </div>
                              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                  <tr>
                                    <th style={{ padding: '4px 8px', fontSize: 9, fontWeight: 600, color: tokens.colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.04em', textAlign: 'left', background: withAlpha(tokens.colors.warning, 0.06), borderBottom: `1px solid ${tokens.colors.borderLight}` }}>Deal Name</th>
                                    <th style={{ padding: '4px 8px', fontSize: 9, fontWeight: 600, color: tokens.colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.04em', textAlign: 'left', background: withAlpha(tokens.colors.warning, 0.06), borderBottom: `1px solid ${tokens.colors.borderLight}` }}>Stage</th>
                                    <th style={{ padding: '4px 8px', fontSize: 9, fontWeight: 600, color: tokens.colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.04em', textAlign: 'right', background: withAlpha(tokens.colors.warning, 0.06), borderBottom: `1px solid ${tokens.colors.borderLight}` }}>Ventas</th>
                                    <th style={{ padding: '4px 8px', fontSize: 9, fontWeight: 600, color: tokens.colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.04em', textAlign: 'right', background: withAlpha(tokens.colors.warning, 0.06), borderBottom: `1px solid ${tokens.colors.borderLight}` }}>Probability</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {a.deals.map((deal: any) => (
                                    <tr key={deal.dealId}>
                                      <td style={{ padding: '4px 8px', fontSize: 11, color: tokens.colors.textPrimary, borderBottom: `1px solid ${tokens.colors.borderLight}` }}>{deal.dealName}</td>
                                      <td style={{ padding: '4px 8px', fontSize: 10, borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
                                        <span style={{
                                          fontSize: 9, fontWeight: 600, textTransform: 'uppercase',
                                          color: tokens.colors.warning, background: withAlpha(tokens.colors.warning, 0.1),
                                          padding: '1px 5px', letterSpacing: '0.03em',
                                        }}>
                                          {deal.stage}
                                        </span>
                                      </td>
                                      <td style={{ padding: '4px 8px', textAlign: 'right', ...numStyle, fontSize: 11, fontWeight: 600, borderBottom: `1px solid ${tokens.colors.borderLight}`, color: tokens.colors.textSecondary }}>
                                        {formatEuro(deal.ventas)}
                                      </td>
                                      <td style={{ padding: '4px 8px', textAlign: 'right', ...numStyle, fontSize: 11, borderBottom: `1px solid ${tokens.colors.borderLight}`, color: tokens.colors.textSecondary }}>
                                        {deal.probability}%
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
              <tfoot>
                <tr style={{ background: tokens.colors.surfaceAlt, borderTop: `1px solid ${tokens.colors.border}` }}>
                  <td style={{ padding: '6px 12px', fontWeight: 600, color: tokens.colors.textPrimary }} colSpan={3}>Total ({drillDownRows.length})</td>
                  <td style={{ padding: '6px 10px', textAlign: 'right', ...numStyle, fontWeight: 600, color: tokens.colors.textSecondary }}>
                    {formatEuro((drillDownRows as any[]).reduce((s, a) => s + a.ventas, 0))}
                  </td>
                  <td colSpan={3} />
                  <td style={{ padding: '6px 12px', textAlign: 'right', ...numStyle, fontWeight: 700, color: netRenewalImpact >= 0 ? tokens.colors.positive : tokens.colors.negative }}>
                    {formatEuroSigned((drillDownRows as any[]).reduce((s, a) => s + a.netImpact, 0))}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </DrillDownContainer>
      )}

      {/* Slider adjustment modal */}
      {sliderTarget && (
        <SliderModal
          target={sliderTarget}
          effNewBizMul={effNewBizMul}
          effExpMul={effExpMul}
          effNoRenewRate={effNoRenewRate}
          effIncrementRate={effIncrementRate}
          onNewBizChange={setNewBusinessMultiplier}
          onExpChange={setExpansionMultiplier}
          onNoRenewChange={setRenewalNoRenewRate}
          onIncrementChange={setRenewalIncrementRate}
          onClose={() => setSliderTarget(null)}
        />
      )}
      </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function DrillDownContainer({
  label, color, icon, subtitle, onClose, children, tokens,
  sectionTitle, sectionSubtitle,
}: {
  label: string; color: string;
  icon: React.ReactNode; subtitle: string; onClose: () => void; children: React.ReactNode;
  tokens: any;
  sectionTitle?: string; sectionSubtitle?: string;
}) {
  return (
    <div style={{
      border: `1px solid ${tokens.colors.borderLight}`,
      boxShadow: tokens.shadows.card,
      overflow: 'hidden',
    }}>
      <div style={{ height: 4, background: color, width: '100%' }} />
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '8px 16px', background: withAlpha(color, 0.06),
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
          {icon}
          <div style={{ flex: 1 }}>
            {sectionTitle ? (
              <SectionHeader title={sectionTitle} subtitle={sectionSubtitle} />
            ) : (
              <>
                <span style={{ fontSize: 12, fontWeight: 600, color }}>{label}</span>
                <span style={{ fontSize: 10, fontWeight: 500, color: tokens.colors.textMuted, marginLeft: 8 }}>{subtitle}</span>
              </>
            )}
          </div>
          {sectionTitle && (
            <span style={{ fontSize: 10, fontWeight: 500, color: tokens.colors.textMuted }}>{subtitle}</span>
          )}
        </div>
        <button onClick={onClose} style={{ padding: 4, border: 'none', background: 'transparent', cursor: 'pointer' }}>
          <IconX style={{ color: tokens.colors.textMuted }} />
        </button>
      </div>
      {children}
    </div>
  );
}

function Th({ children, align, onClick, tokens, style }: { children: React.ReactNode; align?: 'left' | 'center' | 'right'; onClick?: () => void; tokens: any; style?: React.CSSProperties }) {
  return (
    <th
      onClick={onClick}
      style={{
        textAlign: align ?? 'left', padding: '6px 10px', fontSize: 10, fontWeight: 600,
        color: tokens.colors.textMuted, textTransform: 'uppercase', letterSpacing: '0.04em',
        cursor: onClick ? 'pointer' : undefined, userSelect: 'none',
        fontFamily: tokens.fonts.ui,
        ...style,
      }}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>{children}</span>
    </th>
  );
}

function SliderModal({
  target, effNewBizMul, effExpMul, effNoRenewRate, effIncrementRate,
  onNewBizChange, onExpChange, onNoRenewChange, onIncrementChange, onClose,
}: {
  target: 'newBusiness' | 'expansion' | 'renewalRisk';
  effNewBizMul: number; effExpMul: number; effNoRenewRate: number; effIncrementRate: number;
  onNewBizChange: (v: number | null) => void; onExpChange: (v: number | null) => void;
  onNoRenewChange: (v: number | null) => void; onIncrementChange: (v: number | null) => void;
  onClose: () => void;
}) {
  const { tokens } = useTheme();
  const title = target === 'newBusiness' ? 'New Business Adjustment' : target === 'expansion' ? 'Expansion Adjustment' : 'Renewal Adjustments';
  const sliderStyle: React.CSSProperties = { width: '100%', height: 4, accentColor: tokens.colors.series.teal, cursor: 'pointer' };

  const numStyle: React.CSSProperties = {
    fontFamily: tokens.fonts.ui,
    fontVariantNumeric: 'tabular-nums',
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: tokens.zIndex.overlay, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ position: 'absolute', inset: 0, background: withAlpha(tokens.colors.textPrimary, 0.3) }} onClick={onClose} />
      <div style={{ position: 'relative', background: tokens.colors.surface, border: `1px solid ${tokens.colors.borderLight}`, boxShadow: tokens.shadows.modal, padding: 0, width: 380, maxWidth: '90vw', fontFamily: tokens.fonts.ui, overflow: 'hidden' }}>
        <div style={{ height: 4, background: tokens.colors.accent, width: '100%' }} />
        <div style={{ padding: 24 }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: tokens.colors.textPrimary, marginBottom: 4 }}>{title}</h3>
        <p style={{ fontSize: 11, color: tokens.colors.textMuted, marginBottom: 16 }}>
          Adjust forecast parameters without losing active filters.
        </p>

        {target === 'newBusiness' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
              <span style={{ color: tokens.colors.textSecondary }}>Conversion multiplier</span>
              <span style={{ ...numStyle, fontWeight: 600, color: tokens.colors.textPrimary }}>&times;{effNewBizMul.toFixed(2)}</span>
            </div>
            <input type="range" min={50} max={200} step={1} value={Math.round(effNewBizMul * 100)} onChange={e => onNewBizChange(Number(e.target.value) / 100)} style={sliderStyle} />
          </div>
        )}

        {target === 'expansion' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
              <span style={{ color: tokens.colors.textSecondary }}>Conversion multiplier</span>
              <span style={{ ...numStyle, fontWeight: 600, color: tokens.colors.textPrimary }}>&times;{effExpMul.toFixed(2)}</span>
            </div>
            <input type="range" min={50} max={200} step={1} value={Math.round(effExpMul * 100)} onChange={e => onExpChange(Number(e.target.value) / 100)} style={sliderStyle} />
          </div>
        )}

        {target === 'renewalRisk' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                <span style={{ color: tokens.colors.textSecondary }}>Non-renewal rate</span>
                <span style={{ ...numStyle, fontWeight: 600, color: tokens.colors.textPrimary }}>{effNoRenewRate}%</span>
              </div>
              <input type="range" min={0} max={100} step={1} value={Math.round(effNoRenewRate)} onChange={e => onNoRenewChange(Number(e.target.value))} style={sliderStyle} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
                <span style={{ color: tokens.colors.textSecondary }}>Renewal increment rate</span>
                <span style={{ ...numStyle, fontWeight: 600, color: tokens.colors.textPrimary }}>{effIncrementRate}%</span>
              </div>
              <input type="range" min={0} max={100} step={1} value={Math.round(effIncrementRate)} onChange={e => onIncrementChange(Number(e.target.value))} style={sliderStyle} />
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
          <button
            onClick={() => {
              if (target === 'newBusiness') onNewBizChange(null);
              if (target === 'expansion') onExpChange(null);
              if (target === 'renewalRisk') { onNoRenewChange(null); onIncrementChange(null); }
            }}
            style={{ padding: '5px 10px', fontSize: 11, border: `1px solid ${tokens.colors.borderLight}`, background: tokens.colors.surface, color: tokens.colors.textSecondary, cursor: 'pointer', fontFamily: tokens.fonts.ui }}
          >
            Reset
          </button>
          <button onClick={onClose} style={{ padding: '5px 14px', fontSize: 11, border: 'none', background: tokens.colors.textPrimary, color: tokens.colors.surface, fontWeight: 500, cursor: 'pointer', fontFamily: tokens.fonts.ui }}>
            Close
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
