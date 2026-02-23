import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import type { Account, AccountProfile, ForecastData, PipelineDeal, RenewalAccount } from './types';
import { buildDataset, PERIOD_YEAR } from './computations';

// ---------------------------------------------------------------------------
// useTableData — fetch raw table rows for RevoGrid display
// ---------------------------------------------------------------------------

interface TableColumn {
  name: string;
  prop: string;
  size: number;
  sortable: boolean;
}

interface TableDataResult {
  rows: Record<string, unknown>[];
  columns: TableColumn[];
  loading: boolean;
  error: string | null;
  pkColumns: string[];
  refetch: () => void;
}

function snakeToTitle(s: string): string {
  return s
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function columnWidth(name: string): number {
  if (name.includes('description') || name.includes('goals') || name.includes('notes')) return 280;
  if (name.includes('name') || name.includes('title')) return 200;
  if (name.includes('id')) return 120;
  return 140;
}

export function useTableData(
  table: string,
  filters?: Record<string, string>,
): TableDataResult {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [columns, setColumns] = useState<TableColumn[]>([]);
  const [pkColumns, setPkColumns] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [fetchKey, setFetchKey] = useState(0);

  const refetch = useCallback(() => setFetchKey((k) => k + 1), []);

  useEffect(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    if (filters) {
      for (const [k, v] of Object.entries(filters)) {
        if (v) params.set(k, v);
      }
    }

    const qs = params.toString();
    const url = `/api/waterfall/${table}${qs ? `?${qs}` : ''}`;

    fetch(url, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (controller.signal.aborted) return;
        const cols: TableColumn[] = (data.columns ?? []).map((c: any) => ({
          name: snakeToTitle(c.name),
          prop: c.name,
          size: columnWidth(c.name),
          sortable: true,
        }));
        setColumns(cols);
        setRows(data.rows ?? []);
        setPkColumns(data.pkColumns ?? []);
        setLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(err.message ?? 'Failed to load data');
        setLoading(false);
      });

    return () => controller.abort();
  }, [table, JSON.stringify(filters), fetchKey]);

  return { rows, columns, loading, error, pkColumns, refetch };
}

// ---------------------------------------------------------------------------
// useDataset — fetch accounts + nested deals for waterfall computation
// ---------------------------------------------------------------------------

interface DatasetResult {
  accounts: Account[];
  loading: boolean;
  error: string | null;
}

export function useDataset(): DatasetResult {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetched = useRef(false);

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;

    fetch('/api/waterfall/dataset')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: Account[]) => {
        setAccounts(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message ?? 'Failed to load dataset');
        setLoading(false);
      });
  }, []);

  return { accounts, loading, error };
}

// ---------------------------------------------------------------------------
// useForecastData — derive pipeline + renewal data from live accounts/deals
// ---------------------------------------------------------------------------

const HISTORICAL_RATES = {
  renewalNoRenewRate: 12,
  renewalIncrementRate: 5,
};

function deriveForecastData(accounts: Account[]): ForecastData {
  // Current ventas from the year period
  const yearData = buildDataset(accounts, PERIOD_YEAR.start, PERIOD_YEAR.end);

  // Separate pipeline deals (no startDate) from active deals
  const newBusiness: PipelineDeal[] = [];
  const expansion: PipelineDeal[] = [];
  const renewalMap = new Map<string, RenewalAccount>();

  for (const account of accounts) {
    const pipelineDeals = account.deals.filter((d) => !d.startDate);
    const activeDeals = account.deals.filter(
      (d) => d.startDate && (!d.endDate || d.endDate > new Date().toISOString().split('T')[0]),
    );
    const hasActiveDeals = activeDeals.length > 0;

    // Pipeline deals → new business or expansion
    for (const deal of pipelineDeals) {
      const pd: PipelineDeal = {
        id: deal.dealId,
        accountId: account.accountId,
        dealName: deal.dealName,
        accountName: account.accountName,
        kamOwner: account.kamOwner,
        salesOwner: deal.salesOwner ?? account.kamOwner,
        country: account.country,
        stage: deal.stage,
        ventas: deal.ventas,
        probability: deal.probability,
        closingDate: deal.closingDate ?? '',
      };
      if (hasActiveDeals) {
        expansion.push(pd);
      } else {
        newBusiness.push(pd);
      }
    }

    // Accounts with deals ending in the next 18 months → renewal candidates
    const now = new Date();
    const cutoff = new Date(now);
    cutoff.setMonth(cutoff.getMonth() + 18);
    const cutoffStr = cutoff.toISOString().split('T')[0];

    const expiringDeals = account.deals.filter(
      (d) => d.startDate && d.endDate && d.endDate >= now.toISOString().split('T')[0] && d.endDate <= cutoffStr,
    );
    if (expiringDeals.length > 0) {
      const totalVentas = expiringDeals.reduce((s, d) => s + d.ventas, 0);
      const earliestEnd = expiringDeals.reduce(
        (min, d) => (d.endDate! < min ? d.endDate! : min),
        expiringDeals[0].endDate!,
      );

      // Determine renewal status from deal stages
      const renewalDeal = account.deals.find(
        (d) =>
          (d.stage === 'Renewed' || d.stage === 'Closed Won') &&
          d.closingDate &&
          d.closingDate >= PERIOD_YEAR.start,
      );
      const lostDeal = account.deals.find((d) => d.stage === 'Lost' || d.stage === 'Closed Lost');

      let renewalStatus: RenewalAccount['renewalStatus'] = 'no_deal';
      if (renewalDeal) renewalStatus = 'won';
      else if (lostDeal) renewalStatus = 'lost';
      else if (pipelineDeals.length > 0) renewalStatus = 'open';

      const openRenewalDeal = pipelineDeals.find((d) => d.stage !== 'Lost' && d.stage !== 'Closed Lost');

      renewalMap.set(account.accountId, {
        accountId: account.accountId,
        accountName: account.accountName,
        kamOwner: account.kamOwner,
        country: account.country,
        ventas: totalVentas,
        contractEndDate: earliestEnd,
        renewalStatus,
        renewalProbability: renewalStatus === 'won' ? 100 : renewalStatus === 'lost' ? 0 : 70,
        renewalDeal: openRenewalDeal
          ? { dealName: openRenewalDeal.dealName, stage: openRenewalDeal.stage }
          : renewalDeal
            ? { dealName: renewalDeal.dealName, stage: renewalDeal.stage }
            : undefined,
        deals: account.deals,
      });
    }
  }

  const allKams = [...new Set(accounts.map((a) => a.kamOwner))].sort();
  const allCountries = [...new Set(accounts.map((a) => a.country))].sort();

  return {
    currentVentas: yearData.endingVentas,
    currentAccountCount: yearData.endingCount,
    pipeline: { newBusiness, expansion },
    renewalAccounts: Array.from(renewalMap.values()),
    historicalRates: HISTORICAL_RATES,
    filters: { kams: allKams, countries: allCountries },
  };
}

export function useForecastData(): { data: ForecastData | null; loading: boolean; error: string | null } {
  const { accounts, loading, error } = useDataset();

  const data = useMemo(() => {
    if (accounts.length === 0) return null;
    return deriveForecastData(accounts);
  }, [accounts]);

  return { data, loading, error };
}

// ---------------------------------------------------------------------------
// useAccountProfiles — fetch CRM/ERP profiles from DB
// ---------------------------------------------------------------------------

function rowToProfile(r: any, contact?: any): AccountProfile {
  return {
    accountId: r.account_id,
    accountName: r.account_name ?? r.account_id,
    industry: r.industry ?? '',
    employeeCount: Number(r.employee_count) || 0,
    annualRevenue: Number(r.annual_revenue) || 0,
    accountTier: r.account_tier ?? 'SMB',
    npsScore: r.nps_score != null ? Number(r.nps_score) : null,
    healthScore: Number(r.health_score) || 0,
    lastContactDate: r.last_contact_date ?? '',
    primaryContact: contact
      ? {
          name: contact.contact_name ?? '',
          role: contact.contact_role ?? '',
          email: contact.contact_email ?? '',
        }
      : { name: '', role: '', email: '' },
    supportTickets: {
      open: Number(r.support_tickets_open) || 0,
      closed: Number(r.support_tickets_closed) || 0,
      avgResolutionDays: Number(r.support_avg_resolution_days) || 0,
    },
    satisfactionRating: Number(r.satisfaction_rating) || 0,
    totalContractValue: Number(r.total_contract_value) || 0,
    paymentTerms: r.payment_terms ?? 'Net 30',
    outstandingInvoices: Number(r.outstanding_invoices) || 0,
    lastPaymentDate: r.last_payment_date ?? '',
    creditLimit: Number(r.credit_limit) || 0,
    billingFrequency: r.billing_frequency ?? 'Monthly',
    onboardingDate: r.onboarding_date ?? '',
    contractStartDate: r.contract_start_date ?? '',
    contractEndDate: r.contract_end_date ?? '',
    modules: Array.isArray(r.modules) ? r.modules : [],
  };
}

export function useAccountProfiles(): { profiles: AccountProfile[]; loading: boolean; error: string | null } {
  const [profiles, setProfiles] = useState<AccountProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetched = useRef(false);

  useEffect(() => {
    if (fetched.current) return;
    fetched.current = true;

    Promise.all([
      fetch('/api/waterfall/profiles').then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); }),
      fetch('/api/waterfall/contacts').then((r) => r.ok ? r.json() : { rows: [] }),
    ])
      .then(([data, contactData]) => {
        const rows: any[] = data.rows ?? [];
        const contactMap = new Map<string, any>();
        for (const c of contactData.rows ?? []) {
          if (c.is_primary) contactMap.set(c.account_id, c);
        }
        setProfiles(
          rows.map((r) => rowToProfile(r, contactMap.get(r.account_id))),
        );
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message ?? 'Failed to load profiles');
        setLoading(false);
      });
  }, []);

  return { profiles, loading, error };
}
