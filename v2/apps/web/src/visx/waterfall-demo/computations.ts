/**
 * Pure computation functions for waterfall analysis.
 * No data — only logic. Data comes from the DB via API hooks.
 */

import type {
  Account,
  AccountTransition,
  CategoryType,
  CategorySummary,
  Deal,
  WaterfallData,
  WaterfallStep,
} from './types';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

export const CATEGORY_ORDER = [
  'new_client',
  'recovery',
  'expansion',
  'contraction',
  'churn',
  'untouched',
] as const;

export const CATEGORY_LABELS: Record<string, string> = {
  new_client: 'New Clients',
  recovery: 'Recovery',
  expansion: 'Expansion',
  contraction: 'Contraction',
  churn: 'Churn',
  untouched: 'Unchanged',
};

export const PERIOD_YEAR = { start: '2025-01-01', end: '2025-12-31' } as const;
export const PERIOD_QUARTER = { start: '2025-10-01', end: '2025-12-31' } as const;
export const PERIOD_YTD = { start: '2026-01-01', end: '2026-02-28' } as const;
export const PERIOD_MONTH = { start: '2026-01-01', end: '2026-01-31' } as const;

// Label mappings for Account Plan sections
export const POSITION_LABELS: Record<string, string> = {
  know_your_client: 'Know Your Client',
  optimization: 'Optimization',
  conditions: 'Conditions',
  friction: 'Friction',
  growth: 'Growth',
  value_added: 'Value Added',
};

export const DYNAMICS_LABELS: Record<string, string> = {
  market_position: 'Market Position',
  tech_adoption: 'Tech Adoption',
  switching_cost: 'Switching Cost',
  budget_authority: 'Budget Authority',
  partnership_maturity: 'Partnership Maturity',
};

// ---------------------------------------------------------------------------
// Date-driven ventas computation
// ---------------------------------------------------------------------------

function isDealActiveOn(deal: Deal, date: string): boolean {
  if (!deal.startDate) return false;
  if (deal.startDate > date) return false;
  if (deal.endDate && deal.endDate <= date) return false;
  return true;
}

function ventasOnDate(deals: Deal[], date: string): number {
  return deals.reduce((sum, d) => sum + (isDealActiveOn(d, date) ? d.ventas : 0), 0);
}

function hadPriorService(deals: Deal[], periodStart: string): boolean {
  return deals.some((d) => d.endDate && d.endDate <= periodStart && d.startDate && d.startDate < d.endDate);
}

function hasRenewalIn(deals: Deal[], periodStart: string, periodEnd: string): boolean {
  return deals.some(
    (d) =>
      (d.stage === 'Renewed' || d.stage === 'Closed Won') &&
      d.closingDate &&
      d.closingDate >= periodStart &&
      d.closingDate <= periodEnd,
  );
}

function deriveCategory(
  startVentas: number,
  endVentas: number,
  deals: Deal[],
  periodStart: string,
): CategoryType {
  if (startVentas === 0 && endVentas === 0) return 'untouched';
  if (startVentas === 0 && endVentas > 0) {
    return hadPriorService(deals, periodStart) ? 'recovery' : 'new_client';
  }
  if (startVentas > 0 && endVentas === 0) return 'churn';
  if (endVentas > startVentas) return 'expansion';
  if (endVentas < startVentas) return 'contraction';
  return 'untouched';
}

function computeTransition(
  account: Account,
  periodStart: string,
  periodEnd: string,
): AccountTransition {
  const startVentas = ventasOnDate(account.deals, periodStart);
  const endVentas = ventasOnDate(account.deals, periodEnd);
  const ventasImpact = endVentas - startVentas;
  const category = deriveCategory(startVentas, endVentas, account.deals, periodStart);

  const relevantDeals = account.deals.filter((d) => {
    if (isDealActiveOn(d, periodStart)) return true;
    if (isDealActiveOn(d, periodEnd)) return true;
    if (d.startDate && d.startDate >= periodStart && d.startDate <= periodEnd) return true;
    if (d.endDate && d.endDate >= periodStart && d.endDate <= periodEnd) return true;
    return false;
  });

  return {
    accountId: account.accountId,
    accountName: account.accountName,
    kamOwner: account.kamOwner,
    country: account.country,
    category,
    startVentas,
    endVentas,
    ventasImpact,
    hasRenewalInPeriod: hasRenewalIn(account.deals, periodStart, periodEnd),
    deals: relevantDeals,
  };
}

// ---------------------------------------------------------------------------
// Dataset builders
// ---------------------------------------------------------------------------

function buildSteps(startingVentas: number, categories: CategorySummary[]): WaterfallStep[] {
  const steps: WaterfallStep[] = [
    { name: 'Ventas iniciales', value: startingVentas, type: 'total' },
  ];
  for (const c of categories) {
    steps.push({
      name: c.label,
      value: c.ventas,
      type: c.ventas >= 0 ? 'increase' : 'decrease',
    });
  }
  const endVentas = startingVentas + categories.reduce((s, c) => s + c.ventas, 0);
  steps.push({ name: 'Ventas finales', value: endVentas, type: 'total' });
  return steps;
}

function buildCategories(transitions: AccountTransition[]): CategorySummary[] {
  return CATEGORY_ORDER.map((key) => {
    const rows = transitions.filter((t) => t.category === key);
    return {
      key,
      label: CATEGORY_LABELS[key],
      count: rows.length,
      ventas: rows.reduce((s, r) => s + r.ventasImpact, 0),
    };
  });
}

export function buildDataset(
  accounts: Account[],
  periodStart: string,
  periodEnd: string,
): WaterfallData {
  const allTransitions = accounts.map((a) => computeTransition(a, periodStart, periodEnd));
  const transitions = allTransitions.filter(
    (t) => t.startVentas > 0 || t.endVentas > 0,
  );

  const startingVentas = transitions.reduce((s, t) => s + t.startVentas, 0);
  const startingCount = transitions.filter((t) => t.startVentas > 0).length;
  const categories = buildCategories(transitions);
  const steps = buildSteps(startingVentas, categories);
  const endingVentas = transitions.reduce((s, t) => s + t.endVentas, 0);
  const endingCount = transitions.filter((t) => t.endVentas > 0).length;

  // Derive unique KAMs and countries from the accounts
  const kams = [...new Set(accounts.map(a => a.kamOwner))].sort();
  const countries = [...new Set(accounts.map(a => a.country))].sort();

  return {
    periodStart,
    periodEnd,
    steps,
    startingVentas,
    endingVentas,
    startingCount,
    endingCount,
    categories,
    transitions,
    filters: { kams, countries },
  };
}
