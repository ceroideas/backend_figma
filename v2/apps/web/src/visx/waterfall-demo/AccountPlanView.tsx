import React, { useMemo, useState, useEffect, useRef } from 'react';
import { ParentSize } from '@visx/responsive';
import { useTheme } from '@core/theme';
import { withAlpha } from '@core/theme/tokens';
import type { ExportRow } from '@core/types';
import { RadarChart } from '../charts/RadarChart/RadarChart';
import { WaterfallChart } from '../charts/WaterfallChart/WaterfallChart';
import { POSITION_LABELS, DYNAMICS_LABELS, PERIOD_YEAR } from './computations';
import { ExportDropdown } from './ExportDropdown';
import type {
  AccountPlanData,
  AccountProfile,
  Deal,
  PositionDimension,
  PositionScore,
  DynamicsForce,
  DynamicsScore,
  StrategicAssessment,
  FinancialPlanDriver,
  WaterfallStep,
} from './types';

// ---------------------------------------------------------------------------
// Hooks for live DB data
// ---------------------------------------------------------------------------

function useAccountList(): { accounts: AccountPlanData[]; loading: boolean; error: string | null } {
  const [accounts, setAccounts] = useState<AccountPlanData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetched = useRef(false);

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;

    Promise.all([
      fetch('/api/waterfall/dataset').then(r => { if (!r.ok) throw new Error('Failed to load accounts'); return r.json(); }),
      fetch('/api/waterfall/position-scores').then(r => r.ok ? r.json() : { rows: [] }),
    ])
      .then(([accountsData, posRes]) => {
        const posRows: any[] = posRes.rows ?? [];
        const posMap = new Map<string, PositionScore[]>();
        for (const r of posRows) {
          const scores = posMap.get(r.account_id) ?? [];
          scores.push({
            dimension: r.dimension as PositionDimension,
            proxyQ1: Number(r.proxy_q1) || 0,
            proxyQ2: Number(r.proxy_q2) || 0,
            score: Number(r.score) || 0,
          });
          posMap.set(r.account_id, scores);
        }

        const plans: AccountPlanData[] = (accountsData as any[]).map((acc: any) => {
          const totalVentas = acc.deals.reduce((s: number, d: any) => s + (d.ventas || 0), 0);
          return {
            accountId: acc.accountId,
            accountName: acc.accountName,
            currentVentas: totalVentas,
            shareOfWallet: Math.min(100, Math.round(totalVentas / 200)),
            yoyGrowth: 0,
            positionScores: posMap.get(acc.accountId) ?? [],
            dynamicsScores: [],
            deals: acc.deals ?? [],
            strategic: { businessDescription: '', strategicGoals: '', mainInitiatives: [] },
            financialDrivers: [],
          };
        });
        setAccounts(plans);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message ?? 'Failed to load accounts');
        setLoading(false);
      });
  }, []);

  return { accounts, loading, error };
}

function useAccountPlan(accountId: string | null): { plan: AccountPlanData | undefined; profile: AccountProfile | undefined; loading: boolean; error: string | null } {
  const [plan, setPlan] = useState<AccountPlanData | undefined>(undefined);
  const [profile, setProfile] = useState<AccountProfile | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastId = useRef<string | null>(null);

  useEffect(() => {
    if (!accountId) {
      setPlan(undefined);
      setProfile(undefined);
      setError(null);
      lastId.current = null;
      return;
    }
    if (accountId === lastId.current) return;
    lastId.current = accountId;
    setLoading(true);
    setError(null);

    Promise.all([
      fetch(`/api/waterfall/position-scores?account_id=${accountId}`).then(r => { if (!r.ok) throw new Error('Failed to load position scores'); return r.json(); }),
      fetch(`/api/waterfall/dynamics-scores?account_id=${accountId}`).then(r => { if (!r.ok) throw new Error('Failed to load dynamics scores'); return r.json(); }),
      fetch(`/api/waterfall/deals?account_id=${accountId}`).then(r => { if (!r.ok) throw new Error('Failed to load deals'); return r.json(); }),
      fetch(`/api/waterfall/accounts?account_id=${accountId}`).then(r => { if (!r.ok) throw new Error('Failed to load account'); return r.json(); }),
    ])
      .then(([posRes, dynRes, dealsRes, accRes]) => {
        if (lastId.current !== accountId) return;

        const posRows: any[] = posRes.rows ?? [];
        const dynRows: any[] = dynRes.rows ?? [];
        const dealRows: any[] = dealsRes.rows ?? [];
        const accRows: any[] = accRes.rows ?? [];
        const acc = accRows[0];

        if (!acc) {
          setError(`Account ${accountId} not found`);
          setLoading(false);
          return;
        }

        // Build position scores
        const positionScores: PositionScore[] = posRows.map(r => ({
          dimension: r.dimension as PositionDimension,
          proxyQ1: Number(r.proxy_q1) || 0,
          proxyQ2: Number(r.proxy_q2) || 0,
          score: Number(r.score) || 0,
        }));

        // Build dynamics scores
        const dynamicsScores: DynamicsScore[] = dynRows.map(r => ({
          force: r.force as DynamicsForce,
          score: Number(r.score) || 0,
          notes: r.notes || '',
        }));

        // Build strategic assessment from accounts table
        const strategic: StrategicAssessment = {
          businessDescription: acc.business_description || '',
          strategicGoals: acc.strategic_goals || '',
          mainInitiatives: Array.isArray(acc.main_initiatives) ? acc.main_initiatives : (acc.main_initiatives ? [acc.main_initiatives] : []),
        };

        // Map raw deal rows to Deal objects
        const deals: Deal[] = dealRows.map((d: any) => ({
          dealId: d.deal_id,
          dealName: d.deal_name || d.deal_id,
          stage: d.stage || '',
          ventas: Number(d.ventas) || 0,
          probability: Number(d.probability) || 0,
          startDate: d.start_date || undefined,
          endDate: d.end_date || undefined,
          closingDate: d.closing_date || undefined,
          salesOwner: d.sales_owner || undefined,
          notes: d.notes || undefined,
        }));

        // Build financial drivers from deals grouped by driver
        const driverMap = new Map<string, { current: number; target: number }>();
        for (const d of dealRows) {
          const driver = d.driver || 'organic';
          const existing = driverMap.get(driver) || { current: 0, target: 0 };
          existing.current += Number(d.ventas) || 0;
          existing.target += Number(d.ventas) || 0;
          driverMap.set(driver, existing);
        }
        const financialDrivers: FinancialPlanDriver[] = Array.from(driverMap.entries()).map(([driver, data]) => ({
          driver: driver as any,
          currentVentas: data.current,
          targetVentas: data.target * 1.1,
        }));

        const totalVentas = dealRows.reduce((s: number, d: any) => s + (Number(d.ventas) || 0), 0);

        const assembledPlan: AccountPlanData = {
          accountId,
          accountName: acc.account_name || accountId,
          currentVentas: totalVentas,
          shareOfWallet: Math.min(100, Math.round(totalVentas / 200)),
          yoyGrowth: 0,
          positionScores,
          dynamicsScores,
          deals,
          strategic,
          financialDrivers,
        };

        setPlan(assembledPlan);
        setProfile(undefined); // Profile data not yet in DB
        setLoading(false);
      })
      .catch((err) => {
        if (lastId.current !== accountId) return;
        setError(err.message ?? 'Failed to load account plan');
        setLoading(false);
      });
  }, [accountId]);

  return { plan, profile, loading, error };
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

function formatPct(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
}

// ---------------------------------------------------------------------------
// PlanCard — dark blue header card wrapper
// ---------------------------------------------------------------------------

function PlanCard({
  title,
  subtitle,
  children,
  span,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  span?: number;
}) {
  const { tokens, themeName } = useTheme();
  const isDark = themeName === 'midnight';
  const headerBg = isDark ? tokens.colors.surfaceAlt : '#1a2744';
  const headerColor = isDark ? tokens.colors.textPrimary : '#ffffff';

  return (
    <div
      style={{
        gridColumn: span ? `span ${span}` : undefined,
        border: `1px solid ${tokens.colors.borderLight}`,
        boxShadow: tokens.shadows.card,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          background: headerBg,
          padding: '10px 16px',
        }}
      >
        <div
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: headerColor,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          {title}
        </div>
        {subtitle && (
          <div
            style={{
              fontSize: 10,
              color: withAlpha(headerColor, 0.7),
              marginTop: 2,
            }}
          >
            {subtitle}
          </div>
        )}
      </div>
      <div
        style={{
          padding: 16,
          background: tokens.colors.surface,
          flex: 1,
        }}
      >
        {children}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// MiniRadar — compact radar chart using SVG
// ---------------------------------------------------------------------------

function MiniRadar({
  labels,
  values,
  maxValue,
  color,
  size,
}: {
  labels: string[];
  values: number[];
  maxValue: number;
  color: string;
  size: number;
}) {
  const { tokens } = useTheme();
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 28;
  const n = labels.length;

  const angleStep = (2 * Math.PI) / n;

  const toPoint = (i: number, v: number) => {
    const angle = angleStep * i - Math.PI / 2;
    const r = (v / maxValue) * radius;
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
  };

  const gridLevels = [0.25, 0.5, 0.75, 1.0];

  const dataPoints = values.map((v, i) => toPoint(i, v));
  const pathData = dataPoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') + 'Z';

  return (
    <svg width={size} height={size} style={{ display: 'block', margin: '0 auto' }}>
      {/* Grid rings */}
      {gridLevels.map((level) => {
        const pts = labels.map((_, i) => toPoint(i, maxValue * level));
        const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ') + 'Z';
        return (
          <path
            key={level}
            d={d}
            fill="none"
            stroke={tokens.colors.border}
            strokeWidth={0.5}
            opacity={0.6}
          />
        );
      })}

      {/* Axis lines */}
      {labels.map((_, i) => {
        const p = toPoint(i, maxValue);
        return (
          <line
            key={`axis-${i}`}
            x1={cx}
            y1={cy}
            x2={p.x}
            y2={p.y}
            stroke={tokens.colors.border}
            strokeWidth={0.5}
            opacity={0.4}
          />
        );
      })}

      {/* Data polygon */}
      <path
        d={pathData}
        fill={withAlpha(color, 0.15)}
        stroke={color}
        strokeWidth={1.5}
      />

      {/* Data points */}
      {dataPoints.map((p, i) => (
        <circle
          key={`dot-${i}`}
          cx={p.x}
          cy={p.y}
          r={3}
          fill={color}
        />
      ))}

      {/* Labels */}
      {labels.map((label, i) => {
        const p = toPoint(i, maxValue + 2.5);
        const angle = angleStep * i - Math.PI / 2;
        const textAnchor =
          Math.abs(Math.cos(angle)) < 0.1
            ? 'middle'
            : Math.cos(angle) > 0
              ? 'start'
              : 'end';
        const dy = Math.sin(angle) > 0.3 ? 10 : Math.sin(angle) < -0.3 ? -2 : 4;
        return (
          <text
            key={`label-${i}`}
            x={p.x}
            y={p.y + dy}
            textAnchor={textAnchor}
            fontSize={8}
            fontFamily={tokens.fonts.ui}
            fill={tokens.colors.textMuted}
            fontWeight={500}
          >
            {label}
          </text>
        );
      })}
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Account Selector (when no account is selected)
// ---------------------------------------------------------------------------

function AccountSelector({
  onSelect,
}: {
  onSelect: (accountId: string) => void;
}) {
  const { tokens } = useTheme();
  const [search, setSearch] = useState('');
  const { accounts: allPlans, loading: plansLoading, error: plansError } = useAccountList();

  const filtered = useMemo(() => {
    if (!search) return allPlans;
    const q = search.toLowerCase();
    return allPlans.filter(
      (p) =>
        p.accountName.toLowerCase().includes(q) ||
        p.accountId.toLowerCase().includes(q),
    );
  }, [search, allPlans]);

  const numStyle: React.CSSProperties = {
    fontFamily: tokens.fonts.ui,
    fontVariantNumeric: 'tabular-nums',
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <input
          type="text"
          placeholder="Search accounts..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: '6px 12px',
            fontSize: 12,
            border: `1px solid ${tokens.colors.border}`,
            background: tokens.colors.surface,
            color: tokens.colors.textPrimary,
            fontFamily: tokens.fonts.ui,
            outline: 'none',
            borderRadius: 0,
            width: 260,
          }}
        />
        <span style={{ fontSize: 11, color: tokens.colors.textMuted }}>
          {filtered.length} accounts available
        </span>
      </div>

      {plansError && (
        <div style={{ padding: '12px 16px', fontSize: 12, color: tokens.colors.negative, background: withAlpha(tokens.colors.negative, 0.08), border: `1px solid ${withAlpha(tokens.colors.negative, 0.2)}` }}>
          {plansError}
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: 12,
        }}
      >
        {filtered.map((plan) => {
          const avgPosition =
            plan.positionScores.reduce((s, p) => s + p.score, 0) /
            plan.positionScores.length;
          return (
            <button
              key={plan.accountId}
              onClick={() => onSelect(plan.accountId)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                padding: 0,
                background: tokens.colors.surface,
                border: `1px solid ${tokens.colors.borderLight}`,
                boxShadow: tokens.shadows.card,
                cursor: 'pointer',
                textAlign: 'left',
                fontFamily: tokens.fonts.ui,
                overflow: 'hidden',
                transition: 'box-shadow 150ms, border-color 150ms',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = tokens.colors.accent;
                e.currentTarget.style.boxShadow = `0 0 0 1px ${tokens.colors.accent}`;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = tokens.colors.borderLight;
                e.currentTarget.style.boxShadow = tokens.shadows.card;
              }}
            >
              <div style={{ height: 3, background: tokens.colors.accent, width: '100%' }} />
              <div style={{ padding: '10px 14px' }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: tokens.colors.textPrimary,
                  }}
                >
                  {plan.accountName}
                </div>
                <div
                  style={{
                    display: 'flex',
                    gap: 16,
                    marginTop: 6,
                    fontSize: 11,
                  }}
                >
                  <div>
                    <span style={{ color: tokens.colors.textMuted }}>Ventas: </span>
                    <span style={{ ...numStyle, fontWeight: 600, color: tokens.colors.textPrimary }}>
                      {formatEuro(plan.currentVentas)}
                    </span>
                  </div>
                  <div>
                    <span style={{ color: tokens.colors.textMuted }}>SoW: </span>
                    <span style={{ ...numStyle, fontWeight: 600, color: tokens.colors.series.teal }}>
                      {plan.shareOfWallet.toFixed(0)}%
                    </span>
                  </div>
                  <div>
                    <span style={{ color: tokens.colors.textMuted }}>Score: </span>
                    <span
                      style={{
                        ...numStyle,
                        fontWeight: 600,
                        color: avgPosition >= 6 ? tokens.colors.positive : avgPosition >= 4 ? tokens.colors.warning : tokens.colors.negative,
                      }}
                    >
                      {avgPosition.toFixed(1)}
                    </span>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main AccountPlanView
// ---------------------------------------------------------------------------

export function AccountPlanView({
  accountId,
  onSelectAccount,
}: {
  accountId: string | null;
  onSelectAccount: (id: string | null) => void;
}) {
  const { tokens } = useTheme();
  const { plan, profile, loading, error } = useAccountPlan(accountId);

  if (!accountId || (!plan && !loading)) {
    return (
      <div style={{ fontFamily: tokens.fonts.ui }}>
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: tokens.colors.textPrimary }}>
            Select an Account
          </div>
          <div style={{ fontSize: 11, color: tokens.colors.textMuted, marginTop: 2 }}>
            Choose an account to view its Joint Account Plan
          </div>
        </div>
        <AccountSelector onSelect={(id) => onSelectAccount(id)} />
      </div>
    );
  }

  if (loading || !plan) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: tokens.colors.textMuted, fontSize: 12, fontFamily: tokens.fonts.ui }}>
        Loading account plan...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ padding: 40, textAlign: 'center', fontFamily: tokens.fonts.ui }}>
        <div style={{ fontSize: 13, color: tokens.colors.negative, marginBottom: 8 }}>{error}</div>
        <button
          onClick={() => onSelectAccount(null)}
          style={{
            padding: '6px 14px',
            fontSize: 11,
            fontWeight: 500,
            border: `1px solid ${tokens.colors.border}`,
            background: tokens.colors.surface,
            color: tokens.colors.textSecondary,
            cursor: 'pointer',
            fontFamily: tokens.fonts.ui,
          }}
        >
          Back to accounts
        </button>
      </div>
    );
  }

  return <AccountPlanDashboard plan={plan} profile={profile} onBack={() => onSelectAccount(null)} />;
}

// ---------------------------------------------------------------------------
// AccountPlanDashboard — 7 section layout
// ---------------------------------------------------------------------------

function AccountPlanDashboard({
  plan,
  profile: profileProp,
  onBack,
}: {
  plan: AccountPlanData;
  profile?: AccountProfile;
  onBack: () => void;
}) {
  const { tokens } = useTheme();

  const numStyle: React.CSSProperties = {
    fontFamily: tokens.fonts.ui,
    fontVariantNumeric: 'tabular-nums',
  };

  const profile = profileProp ?? null;

  // Overall scores
  const overallPosition = useMemo(
    () => plan.positionScores.reduce((s, p) => s + p.score, 0) / plan.positionScores.length,
    [plan.positionScores],
  );
  const overallDynamics = useMemo(
    () => plan.dynamicsScores.reduce((s, d) => s + d.score, 0) / plan.dynamicsScores.length,
    [plan.dynamicsScores],
  );

  // Financial plan waterfall from deals reconstruction
  const financialSteps: WaterfallStep[] = useMemo(() => {
    const periodStart = PERIOD_YEAR.start;
    const periodEnd = PERIOD_YEAR.end;

    // Active deals at period start
    const activeAtStart = plan.deals.filter(d =>
      d.startDate && d.startDate <= periodStart && (!d.endDate || d.endDate > periodStart),
    );
    const startVentas = activeAtStart.reduce((s, d) => s + d.ventas, 0);

    const steps: WaterfallStep[] = [
      { name: 'Ventas iniciales', value: startVentas, type: 'total' },
    ];

    // Deals that started during the period (new ventas)
    const started = plan.deals.filter(d =>
      d.startDate && d.startDate >= periodStart && d.startDate <= periodEnd,
    );
    for (const d of started) {
      steps.push({ name: d.dealName, value: d.ventas, type: 'increase' });
    }

    // Deals that ended during the period (lost ventas — only those active at start)
    const ended = plan.deals.filter(d =>
      d.endDate && d.endDate >= periodStart && d.endDate <= periodEnd &&
      d.startDate && d.startDate < periodStart,
    );
    for (const d of ended) {
      steps.push({ name: d.dealName, value: -d.ventas, type: 'decrease' });
    }

    // Pipeline deals (no startDate) as potential growth
    const pipeline = plan.deals.filter(d => !d.startDate && d.ventas > 0);
    for (const d of pipeline) {
      steps.push({ name: `${d.dealName} (pipeline)`, value: d.ventas, type: 'increase' });
    }

    const endVentas = startVentas
      + started.reduce((s, d) => s + d.ventas, 0)
      - ended.reduce((s, d) => s + d.ventas, 0)
      + pipeline.reduce((s, d) => s + d.ventas, 0);
    steps.push({ name: 'Ventas objetivo', value: endVentas, type: 'total' });

    return steps;
  }, [plan.deals]);

  // Deals sorted for the list: active first, then pipeline, then ended
  const sortedDeals = useMemo(() => {
    const now = new Date().toISOString().split('T')[0];
    return [...plan.deals].sort((a, b) => {
      const aActive = a.startDate && (!a.endDate || a.endDate > now) ? 0 : a.startDate ? 2 : 1;
      const bActive = b.startDate && (!b.endDate || b.endDate > now) ? 0 : b.startDate ? 2 : 1;
      if (aActive !== bActive) return aActive - bActive;
      return b.ventas - a.ventas;
    });
  }, [plan.deals]);

  // Health/sat color helpers
  const healthColor = (score: number) =>
    score >= 70 ? tokens.colors.positive :
    score >= 40 ? tokens.colors.warning :
    tokens.colors.negative;

  const satColor = (rating: number) =>
    rating >= 4 ? tokens.colors.positive :
    rating >= 3 ? tokens.colors.warning :
    tokens.colors.negative;

  // ExportRow data for showcase RadarCharts (values scaled 0-100)
  const positionExportRows = useMemo<ExportRow[]>(() =>
    plan.positionScores.map(p => ({
      Axis: POSITION_LABELS[p.dimension],
      Q1: p.proxyQ1 * 10,
      Q2: p.proxyQ2 * 10,
    })), [plan.positionScores]);

  const dynamicsExportRows = useMemo<ExportRow[]>(() =>
    plan.dynamicsScores.map(d => ({
      Axis: DYNAMICS_LABELS[d.force],
      Score: d.score * 10,
      Target: 100,
    })), [plan.dynamicsScores]);

  // ExportRow data for showcase WaterfallChart
  const waterfallExportRows = useMemo<ExportRow[]>(() =>
    financialSteps.map(step => ({
      label: step.name,
      value: step.value,
      isTotal: step.type === 'total' ? 'yes' : 'no',
    })), [financialSteps]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, fontFamily: tokens.fonts.ui }}>
      {/* Header bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button
          onClick={onBack}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            padding: '4px 10px',
            fontSize: 11,
            fontWeight: 500,
            border: `1px solid ${tokens.colors.border}`,
            background: tokens.colors.surface,
            color: tokens.colors.textSecondary,
            cursor: 'pointer',
            fontFamily: tokens.fonts.ui,
          }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          All Accounts
        </button>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: tokens.colors.textPrimary }}>
            {plan.accountName}
          </div>
          <div style={{ fontSize: 11, color: tokens.colors.textMuted }}>
            Joint Account Plan &middot; {plan.accountId}
          </div>
        </div>
        <ExportDropdown plan={plan} profile={profile ?? undefined} />
      </div>

      {/* KPI Row — Client Potential */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
        {[
          {
            label: 'Ventas recurrentes',
            value: formatEuro(plan.currentVentas),
            color: tokens.colors.series.blue,
          },
          {
            label: 'Share of Wallet',
            value: `${plan.shareOfWallet.toFixed(0)}%`,
            color: tokens.colors.series.teal,
          },
          {
            label: 'YoY Growth',
            value: formatPct(plan.yoyGrowth),
            color: plan.yoyGrowth >= 0 ? tokens.colors.positive : tokens.colors.negative,
          },
          {
            label: 'Position Score',
            value: overallPosition.toFixed(1),
            color: overallPosition >= 6 ? tokens.colors.positive : overallPosition >= 4 ? tokens.colors.warning : tokens.colors.negative,
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            style={{
              background: tokens.colors.surface,
              border: `1px solid ${tokens.colors.borderLight}`,
              boxShadow: tokens.shadows.card,
              overflow: 'hidden',
            }}
          >
            <div style={{ height: 3, background: kpi.color, width: '100%' }} />
            <div style={{ padding: '10px 14px' }}>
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
                  fontSize: 22,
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

      {/* Client Profile — health, CRM/ERP data */}
      {profile && (
        <PlanCard title="Client Profile" subtitle={`${profile.industry} \u00B7 ${profile.accountTier} \u00B7 ${profile.employeeCount.toLocaleString()} employees`}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            {/* Column 1: Health & Scores */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: tokens.colors.textMuted }}>
                Health & Scores
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                <div style={{ background: tokens.colors.surfaceAlt, padding: '8px 10px' }}>
                  <div style={{ fontSize: 8, fontWeight: 600, textTransform: 'uppercase', color: tokens.colors.textMuted }}>Health</div>
                  <div style={{ fontSize: 20, fontWeight: 700, ...numStyle, color: healthColor(profile.healthScore), marginTop: 2 }}>{profile.healthScore}</div>
                </div>
                <div style={{ background: tokens.colors.surfaceAlt, padding: '8px 10px' }}>
                  <div style={{ fontSize: 8, fontWeight: 600, textTransform: 'uppercase', color: tokens.colors.textMuted }}>NPS</div>
                  <div style={{ fontSize: 20, fontWeight: 700, ...numStyle, color: profile.npsScore != null ? tokens.colors.textPrimary : tokens.colors.textMuted, marginTop: 2 }}>{profile.npsScore ?? '\u2014'}</div>
                </div>
                <div style={{ background: tokens.colors.surfaceAlt, padding: '8px 10px' }}>
                  <div style={{ fontSize: 8, fontWeight: 600, textTransform: 'uppercase', color: tokens.colors.textMuted }}>Satisfaction</div>
                  <div style={{ fontSize: 20, fontWeight: 700, ...numStyle, color: satColor(profile.satisfactionRating), marginTop: 2 }}>{profile.satisfactionRating.toFixed(1)}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px', fontSize: 11 }}>
                <span style={{ color: tokens.colors.textMuted, fontWeight: 500 }}>Annual Revenue</span>
                <span style={{ ...numStyle, fontWeight: 600, color: tokens.colors.textPrimary }}>{'\u20AC'}{profile.annualRevenue.toLocaleString()}M</span>
                <span style={{ color: tokens.colors.textMuted, fontWeight: 500 }}>Contract Value</span>
                <span style={{ ...numStyle, fontWeight: 600, color: tokens.colors.textPrimary }}>{formatEuro(profile.totalContractValue)}</span>
                <span style={{ color: tokens.colors.textMuted, fontWeight: 500 }}>Open Tickets</span>
                <span style={{ ...numStyle, fontWeight: 600, color: profile.supportTickets.open > 3 ? tokens.colors.negative : profile.supportTickets.open > 0 ? tokens.colors.warning : tokens.colors.positive }}>{profile.supportTickets.open}</span>
                <span style={{ color: tokens.colors.textMuted, fontWeight: 500 }}>Avg Resolution</span>
                <span style={{ ...numStyle, fontWeight: 500, color: tokens.colors.textSecondary }}>{profile.supportTickets.avgResolutionDays}d</span>
              </div>
            </div>

            {/* Column 2: Contract & Billing */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: tokens.colors.textMuted }}>
                Contract & Billing
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px', fontSize: 11 }}>
                <span style={{ color: tokens.colors.textMuted, fontWeight: 500 }}>Contract Period</span>
                <span style={{ ...numStyle, fontWeight: 500, color: tokens.colors.textSecondary }}>{profile.contractStartDate} {'\u2192'} {profile.contractEndDate}</span>
                <span style={{ color: tokens.colors.textMuted, fontWeight: 500 }}>Onboarding</span>
                <span style={{ ...numStyle, fontWeight: 500, color: tokens.colors.textSecondary }}>{profile.onboardingDate}</span>
                <span style={{ color: tokens.colors.textMuted, fontWeight: 500 }}>Payment Terms</span>
                <span style={{ fontWeight: 500, color: tokens.colors.textSecondary }}>{profile.paymentTerms}</span>
                <span style={{ color: tokens.colors.textMuted, fontWeight: 500 }}>Billing</span>
                <span style={{ fontWeight: 500, color: tokens.colors.textSecondary }}>{profile.billingFrequency}</span>
                <span style={{ color: tokens.colors.textMuted, fontWeight: 500 }}>Credit Limit</span>
                <span style={{ ...numStyle, fontWeight: 500, color: tokens.colors.textSecondary }}>{formatEuro(profile.creditLimit)}</span>
                <span style={{ color: tokens.colors.textMuted, fontWeight: 500 }}>Outstanding</span>
                <span style={{ ...numStyle, fontWeight: 600, color: profile.outstandingInvoices > 0 ? tokens.colors.negative : tokens.colors.positive }}>{formatEuro(profile.outstandingInvoices)}</span>
                <span style={{ color: tokens.colors.textMuted, fontWeight: 500 }}>Last Payment</span>
                <span style={{ ...numStyle, fontWeight: 500, color: tokens.colors.textSecondary }}>{profile.lastPaymentDate}</span>
              </div>
            </div>

            {/* Column 3: Contact & Modules */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: tokens.colors.textMuted }}>
                Primary Contact
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: 11 }}>
                <span style={{ fontWeight: 600, color: tokens.colors.textPrimary }}>{profile.primaryContact.name}</span>
                <span style={{ color: tokens.colors.textSecondary }}>{profile.primaryContact.role}</span>
                <span style={{ color: tokens.colors.series.teal, fontSize: 10 }}>{profile.primaryContact.email}</span>
                <span style={{ color: tokens.colors.textMuted, fontSize: 10, marginTop: 2 }}>Last contact: {profile.lastContactDate}</span>
              </div>
              <div style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: tokens.colors.textMuted, marginTop: 4 }}>
                Active Modules ({profile.modules.length})
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {profile.modules.map((m) => (
                  <span
                    key={m}
                    style={{
                      fontSize: 9,
                      fontWeight: 500,
                      padding: '2px 6px',
                      background: withAlpha(tokens.colors.series.teal, 0.08),
                      color: tokens.colors.series.teal,
                    }}
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </PlanCard>
      )}

      {/* Main grid — 4 columns */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 12,
        }}
      >
        {/* 1. Position Assessment — span 2 */}
        <PlanCard title="Position Assessment" subtitle={`Overall: ${overallPosition.toFixed(1)} / 10`} span={2}>
          {positionExportRows.length > 0 && (
            <div style={{ height: 300 }}>
              <ParentSize>
                {({ width, height }) => (
                  <RadarChart width={width} height={height} externalData={positionExportRows} />
                )}
              </ParentSize>
            </div>
          )}
        </PlanCard>

        {/* 2. Client Dynamics — span 2 */}
        <PlanCard title="Client Dynamics" subtitle={`Overall: ${overallDynamics.toFixed(1)} / 10`} span={2}>
          {dynamicsExportRows.length > 0 && (
            <div style={{ height: 300 }}>
              <ParentSize>
                {({ width, height }) => (
                  <RadarChart width={width} height={height} externalData={dynamicsExportRows} />
                )}
              </ParentSize>
            </div>
          )}
        </PlanCard>

        {/* 3. Deals List — span 2 */}
        <PlanCard title="Deals" subtitle={`${sortedDeals.length} deals`} span={2}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {sortedDeals.map((deal) => {
              const now = new Date().toISOString().split('T')[0];
              const isActive = deal.startDate && (!deal.endDate || deal.endDate > now);
              const isPipeline = !deal.startDate;
              const statusColor = isActive ? tokens.colors.positive : isPipeline ? tokens.colors.series.amber : tokens.colors.textMuted;
              const statusLabel = isActive ? 'Active' : isPipeline ? 'Pipeline' : 'Ended';

              return (
                <div
                  key={deal.dealId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '6px 0',
                    borderBottom: `1px solid ${tokens.colors.borderLight}`,
                    fontSize: 11,
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: '50%',
                      background: statusColor,
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ flex: 1, color: tokens.colors.textPrimary, fontWeight: 500 }}>
                    {deal.dealName}
                  </span>
                  <span style={{ fontSize: 9, fontWeight: 500, color: statusColor, width: 48, textAlign: 'center' }}>
                    {statusLabel}
                  </span>
                  <span style={{ ...numStyle, fontWeight: 600, color: tokens.colors.textPrimary, width: 70, textAlign: 'right' }}>
                    {formatEuro(deal.ventas)}
                  </span>
                  <span style={{ fontSize: 9, color: tokens.colors.textMuted, width: 55, textAlign: 'right' }}>
                    {deal.stage}
                  </span>
                </div>
              );
            })}
            {sortedDeals.length === 0 && (
              <div style={{ fontSize: 11, color: tokens.colors.textMuted, padding: '12px 0' }}>
                No deals found for this account
              </div>
            )}
          </div>
        </PlanCard>

        {/* 4. Strategic Assessment — span 2 */}
        <PlanCard title="Strategic Assessment" subtitle="Business context & initiatives" span={2}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: tokens.colors.textMuted, marginBottom: 4 }}>
                Business Description
              </div>
              <div style={{ fontSize: 11, color: tokens.colors.textSecondary, lineHeight: 1.5 }}>
                {plan.strategic.businessDescription}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: tokens.colors.textMuted, marginBottom: 4 }}>
                Strategic Goals
              </div>
              <div style={{ fontSize: 11, color: tokens.colors.textSecondary, lineHeight: 1.5 }}>
                {plan.strategic.strategicGoals}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: tokens.colors.textMuted, marginBottom: 4 }}>
                Main Initiatives
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {plan.strategic.mainInitiatives.map((initiative, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 6, fontSize: 11, color: tokens.colors.textSecondary }}>
                    <span style={{ color: tokens.colors.accent, fontWeight: 700, fontSize: 10, flexShrink: 0, marginTop: 1 }}>{i + 1}.</span>
                    <span style={{ lineHeight: 1.4 }}>{initiative}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </PlanCard>

        {/* 5. Financial Plan — deals reconstruction waterfall, full width span 4 */}
        <PlanCard title="Financial Plan" subtitle="Ventas reconstruction from deals" span={4}>
          {waterfallExportRows.length > 0 && (
            <div style={{ height: 320 }}>
              <ParentSize>
                {({ width, height }) => (
                  <WaterfallChart width={width} height={height} externalData={waterfallExportRows} />
                )}
              </ParentSize>
            </div>
          )}
        </PlanCard>
      </div>
    </div>
  );
}
