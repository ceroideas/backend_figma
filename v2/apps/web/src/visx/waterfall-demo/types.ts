// ---------------------------------------------------------------------------
// Deal — the atomic unit of ventas. Dates drive all value reconstruction.
// ---------------------------------------------------------------------------

export interface Deal {
  dealId: string;
  dealName: string;
  stage: string;
  /** Ventas recurrentes — ALWAYS positive. */
  ventas: number;
  probability: number;
  /** When this deal's ventas contribution begins (ISO date). Undefined for pipeline deals. */
  startDate?: string;
  /** When this deal's ventas contribution ends (ISO date). Undefined = still active. */
  endDate?: string;
  /** CRM close date (won) or expected close date (pipeline). */
  closingDate?: string;
  salesOwner?: string;
  notes?: string;
}

// ---------------------------------------------------------------------------
// Account — raw source data. One per company, all deals included.
// ---------------------------------------------------------------------------

export interface Account {
  accountId: string;
  accountName: string;
  kamOwner: string;
  country: string;
  deals: Deal[];
}

// ---------------------------------------------------------------------------
// Waterfall types — computed from accounts + period
// ---------------------------------------------------------------------------

export type CategoryType =
  | 'new_client'
  | 'recovery'
  | 'expansion'
  | 'contraction'
  | 'churn'
  | 'untouched';

export interface WaterfallStep {
  name: string;
  value: number;
  type: 'total' | 'increase' | 'decrease';
}

export interface AccountTransition {
  accountId: string;
  accountName: string;
  kamOwner: string;
  country: string;
  category: CategoryType;
  startVentas: number;
  endVentas: number;
  ventasImpact: number;
  hasRenewalInPeriod: boolean;
  deals: Deal[];
}

export interface CategorySummary {
  key: string;
  label: string;
  count: number;
  ventas: number;
}

export interface WaterfallData {
  periodStart: string;
  periodEnd: string;
  steps: WaterfallStep[];
  startingVentas: number;
  endingVentas: number;
  startingCount: number;
  endingCount: number;
  categories: CategorySummary[];
  transitions: AccountTransition[];
  filters: {
    kams: string[];
    countries: string[];
  };
}

// ---------------------------------------------------------------------------
// Account Profile — CRM + ERP data for Account Analysis tab
// ---------------------------------------------------------------------------

export interface AccountProfile {
  accountId: string;
  accountName: string;
  // CRM
  industry: string;
  employeeCount: number;
  annualRevenue: number; // millions EUR
  accountTier: 'Enterprise' | 'Mid-Market' | 'SMB';
  npsScore: number | null;
  healthScore: number; // 0-100
  lastContactDate: string;
  primaryContact: { name: string; role: string; email: string };
  supportTickets: { open: number; closed: number; avgResolutionDays: number };
  satisfactionRating: number; // 1-5
  // ERP
  totalContractValue: number;
  paymentTerms: 'Net 15' | 'Net 30' | 'Net 60' | 'Net 90';
  outstandingInvoices: number;
  lastPaymentDate: string;
  creditLimit: number;
  billingFrequency: 'Monthly' | 'Quarterly' | 'Annual';
  // Metadata
  onboardingDate: string;
  contractStartDate: string;
  contractEndDate: string;
  modules: string[];
}

// ---------------------------------------------------------------------------
// Account Plan — Joint Account Plan dashboard types
// ---------------------------------------------------------------------------

export type PositionDimension =
  | 'know_your_client'
  | 'optimization'
  | 'conditions'
  | 'friction'
  | 'growth'
  | 'value_added';

export interface PositionScore {
  dimension: PositionDimension;
  proxyQ1: number; // 1-10
  proxyQ2: number; // 1-10
  score: number;   // average of Q1 + Q2
}

export type DynamicsForce =
  | 'market_position'
  | 'tech_adoption'
  | 'switching_cost'
  | 'budget_authority'
  | 'partnership_maturity';

export interface DynamicsScore {
  force: DynamicsForce;
  score: number; // 1-10
  notes: string;
}

export interface StrategicAssessment {
  businessDescription: string;
  strategicGoals: string;
  mainInitiatives: string[];
}

export type DealDriver =
  | 'organic'
  | 'penetration'
  | 'upselling'
  | 'risks_jtbd';

export interface FinancialPlanDriver {
  driver: DealDriver;
  currentVentas: number;
  targetVentas: number;
}

// ---------------------------------------------------------------------------
// Forecast types — pipeline deals and renewal accounts
// ---------------------------------------------------------------------------

export interface PipelineDeal {
  id: string;
  accountId: string;
  dealName: string;
  accountName: string;
  kamOwner: string;
  salesOwner: string;
  country: string;
  stage: string;
  ventas: number;
  probability: number;
  closingDate: string;
}

export interface RenewalAccount {
  accountId: string;
  accountName: string;
  kamOwner: string;
  country: string;
  ventas: number;
  contractEndDate: string;
  renewalStatus: 'won' | 'lost' | 'open' | 'no_deal';
  renewalProbability: number;
  renewalDeal?: { dealName: string; stage: string };
  deals: Deal[];
}

export interface ForecastData {
  currentVentas: number;
  currentAccountCount: number;
  pipeline: {
    newBusiness: PipelineDeal[];
    expansion: PipelineDeal[];
  };
  renewalAccounts: RenewalAccount[];
  historicalRates: {
    renewalNoRenewRate: number;
    renewalIncrementRate: number;
  };
  filters: {
    kams: string[];
    countries: string[];
  };
}

// ---------------------------------------------------------------------------
// Account Plan types
// ---------------------------------------------------------------------------

export interface AccountPlanData {
  accountId: string;
  accountName: string;
  // Client Potential KPIs
  currentVentas: number;
  shareOfWallet: number;  // 0-100%
  yoyGrowth: number;      // percentage
  // Sections
  positionScores: PositionScore[];
  dynamicsScores: DynamicsScore[];
  deals: Deal[];
  strategic: StrategicAssessment;
  financialDrivers: FinancialPlanDriver[];
}
