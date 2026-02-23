/**
 * Slide builder functions for Account Plan PPTX export.
 * Each function adds one slide to a PptxGenJS presentation.
 */
import type PptxGenJS from 'pptxgenjs';
import type {
  AccountPlanData,
  AccountProfile,
  WaterfallStep,
} from '../types';
import { POSITION_LABELS, DYNAMICS_LABELS } from '../computations';
import type { ThemeTokens } from '@core/theme/themeTypes';

// ---------------------------------------------------------------------------
// Slide theme — mapped from design tokens (hex WITHOUT # prefix)
// ---------------------------------------------------------------------------

export interface SlideTheme {
  bg: string;
  surface: string;
  text: string;
  textSec: string;
  muted: string;
  accent: string;
  headerBg: string;
  headerText: string;
  positive: string;
  negative: string;
  warning: string;
  blue: string;
  teal: string;
  cyan: string;
  green: string;
  amber: string;
  violet: string;
  red: string;
  border: string;
  font: string;
  isDark: boolean;
}

function strip(hex: string): string {
  return hex.replace('#', '');
}

export function createSlideTheme(tokens: ThemeTokens, themeName: string): SlideTheme {
  const isDark = themeName === 'midnight';
  return {
    bg: strip(tokens.colors.bg),
    surface: strip(tokens.colors.surface),
    text: strip(tokens.colors.textPrimary),
    textSec: strip(tokens.colors.textSecondary),
    muted: strip(tokens.colors.textMuted),
    accent: strip(tokens.colors.accent),
    headerBg: isDark ? strip(tokens.colors.surfaceAlt) : '1a2744',
    headerText: isDark ? strip(tokens.colors.textPrimary) : 'ffffff',
    positive: strip(tokens.colors.positive),
    negative: strip(tokens.colors.negative),
    warning: strip(tokens.colors.warning),
    blue: strip(tokens.colors.series.blue),
    teal: strip(tokens.colors.series.teal),
    cyan: strip(tokens.colors.series.cyan),
    green: strip(tokens.colors.series.green),
    amber: strip(tokens.colors.series.amber),
    violet: strip(tokens.colors.series.violet),
    red: strip(tokens.colors.series.red),
    border: strip(tokens.colors.border),
    font: 'Inter',
    isDark,
  };
}

// ---------------------------------------------------------------------------
// Slide master — accent bar + footer
// ---------------------------------------------------------------------------

export function defineSlideMaster(pptx: PptxGenJS, theme: SlideTheme): void {
  pptx.defineSlideMaster({
    title: 'ACCOUNT_PLAN',
    background: { color: theme.bg },
    objects: [
      // Top accent bar
      { rect: { x: 0, y: 0, w: '100%', h: 0.06, fill: { color: theme.accent } } },
      // Footer
      {
        text: {
          text: `Generated ${new Date().toLocaleDateString('en-GB')}`,
          options: {
            x: 0.5,
            y: 7.1,
            w: 12.33,
            h: 0.3,
            fontSize: 7,
            fontFace: theme.font,
            color: theme.muted,
            align: 'right',
          },
        },
      },
    ],
  });
}

// ---------------------------------------------------------------------------
// Helpers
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

type TableRow = Array<{ text: string; options?: Record<string, unknown> }>;

function headerCell(text: string, theme: SlideTheme): { text: string; options: Record<string, unknown> } {
  return {
    text,
    options: {
      bold: true,
      fontSize: 8,
      fontFace: theme.font,
      color: theme.headerText,
      fill: { color: theme.headerBg },
      align: 'left',
      valign: 'middle',
    },
  };
}

function dataCell(text: string, theme: SlideTheme, opts?: Record<string, unknown>): { text: string; options: Record<string, unknown> } {
  return {
    text,
    options: {
      fontSize: 8,
      fontFace: theme.font,
      color: theme.text,
      fill: { color: theme.surface },
      align: 'left',
      valign: 'middle',
      ...opts,
    },
  };
}

// ---------------------------------------------------------------------------
// 1. Title slide
// ---------------------------------------------------------------------------

export function addTitleSlide(pptx: PptxGenJS, plan: AccountPlanData, theme: SlideTheme): void {
  const slide = pptx.addSlide({ masterName: 'ACCOUNT_PLAN' });

  slide.addText(plan.accountName, {
    x: 0.8,
    y: 2.2,
    w: 11.73,
    h: 1.2,
    fontSize: 36,
    fontFace: theme.font,
    color: theme.text,
    bold: true,
  });

  slide.addText('Joint Account Plan', {
    x: 0.8,
    y: 3.3,
    w: 11.73,
    h: 0.6,
    fontSize: 18,
    fontFace: theme.font,
    color: theme.muted,
  });

  slide.addText(`Account ID: ${plan.accountId}`, {
    x: 0.8,
    y: 4.0,
    w: 11.73,
    h: 0.4,
    fontSize: 11,
    fontFace: theme.font,
    color: theme.muted,
  });

  // Accent bar decoration
  slide.addShape('rect' as unknown as PptxGenJS.ShapeType, {
    x: 0.8,
    y: 2.0,
    w: 1.6,
    h: 0.06,
    fill: { color: theme.accent },
  });
}

// ---------------------------------------------------------------------------
// 2. KPI slide
// ---------------------------------------------------------------------------

export function addKpiSlide(
  pptx: PptxGenJS,
  plan: AccountPlanData,
  overallPosition: number,
  theme: SlideTheme,
): void {
  const slide = pptx.addSlide({ masterName: 'ACCOUNT_PLAN' });

  slide.addText('Client Potential', {
    x: 0.5,
    y: 0.3,
    w: 12.33,
    h: 0.5,
    fontSize: 16,
    fontFace: theme.font,
    color: theme.text,
    bold: true,
  });

  const kpis = [
    { label: 'Ventas recurrentes', value: formatEuro(plan.currentVentas), color: theme.blue },
    { label: 'Share of Wallet', value: `${plan.shareOfWallet.toFixed(0)}%`, color: theme.teal },
    { label: 'YoY Growth', value: formatPct(plan.yoyGrowth), color: plan.yoyGrowth >= 0 ? theme.positive : theme.negative },
    { label: 'Position Score', value: overallPosition.toFixed(1), color: overallPosition >= 6 ? theme.positive : overallPosition >= 4 ? theme.warning : theme.negative },
  ];

  const cardW = 2.8;
  const gap = 0.3;
  const startX = 0.5;

  kpis.forEach((kpi, i) => {
    const x = startX + i * (cardW + gap);
    const y = 1.2;

    // Card background
    slide.addShape('rect' as unknown as PptxGenJS.ShapeType, {
      x,
      y,
      w: cardW,
      h: 1.4,
      fill: { color: theme.surface },
      line: { color: theme.border, width: 0.5 },
    });

    // Color accent bar
    slide.addShape('rect' as unknown as PptxGenJS.ShapeType, {
      x,
      y,
      w: cardW,
      h: 0.06,
      fill: { color: kpi.color },
    });

    // Label
    slide.addText(kpi.label.toUpperCase(), {
      x: x + 0.2,
      y: y + 0.2,
      w: cardW - 0.4,
      h: 0.3,
      fontSize: 8,
      fontFace: theme.font,
      color: theme.muted,
      bold: true,
    });

    // Value
    slide.addText(kpi.value, {
      x: x + 0.2,
      y: y + 0.5,
      w: cardW - 0.4,
      h: 0.7,
      fontSize: 28,
      fontFace: theme.font,
      color: kpi.color,
      bold: true,
    });
  });
}

// ---------------------------------------------------------------------------
// 3. Profile slide (internal only)
// ---------------------------------------------------------------------------

export function addProfileSlide(
  pptx: PptxGenJS,
  profile: AccountProfile,
  theme: SlideTheme,
): void {
  const slide = pptx.addSlide({ masterName: 'ACCOUNT_PLAN' });

  slide.addText('Client Profile', {
    x: 0.5,
    y: 0.3,
    w: 6,
    h: 0.5,
    fontSize: 16,
    fontFace: theme.font,
    color: theme.text,
    bold: true,
  });

  slide.addText(`${profile.industry} \u00B7 ${profile.accountTier} \u00B7 ${profile.employeeCount.toLocaleString()} employees`, {
    x: 0.5,
    y: 0.7,
    w: 12.33,
    h: 0.3,
    fontSize: 9,
    fontFace: theme.font,
    color: theme.muted,
  });

  // Column 1: Health & Scores
  const colY = 1.3;
  slide.addText('HEALTH & SCORES', {
    x: 0.5,
    y: colY,
    w: 4,
    h: 0.3,
    fontSize: 8,
    fontFace: theme.font,
    color: theme.muted,
    bold: true,
  });

  const healthRows: TableRow[] = [
    [headerCell('Metric', theme), headerCell('Value', theme)],
    [dataCell('Health Score', theme), dataCell(String(profile.healthScore), theme, { color: profile.healthScore >= 70 ? theme.positive : profile.healthScore >= 40 ? theme.warning : theme.negative, bold: true })],
    [dataCell('NPS', theme), dataCell(profile.npsScore != null ? String(profile.npsScore) : '\u2014', theme)],
    [dataCell('Satisfaction', theme), dataCell(profile.satisfactionRating.toFixed(1), theme)],
    [dataCell('Annual Revenue', theme), dataCell(`\u20AC${profile.annualRevenue.toLocaleString()}M`, theme)],
    [dataCell('Contract Value', theme), dataCell(formatEuro(profile.totalContractValue), theme)],
    [dataCell('Open Tickets', theme), dataCell(String(profile.supportTickets.open), theme, { color: profile.supportTickets.open > 3 ? theme.negative : theme.positive })],
  ];

  slide.addTable(healthRows, {
    x: 0.5,
    y: colY + 0.35,
    w: 3.8,
    colW: [2.2, 1.6],
    rowH: 0.28,
    border: { type: 'solid', pt: 0.5, color: theme.border },
  });

  // Column 2: Contract & Billing
  slide.addText('CONTRACT & BILLING', {
    x: 4.8,
    y: colY,
    w: 4,
    h: 0.3,
    fontSize: 8,
    fontFace: theme.font,
    color: theme.muted,
    bold: true,
  });

  const contractRows: TableRow[] = [
    [headerCell('Field', theme), headerCell('Value', theme)],
    [dataCell('Contract Period', theme), dataCell(`${profile.contractStartDate} \u2192 ${profile.contractEndDate}`, theme)],
    [dataCell('Onboarding', theme), dataCell(profile.onboardingDate, theme)],
    [dataCell('Payment Terms', theme), dataCell(profile.paymentTerms, theme)],
    [dataCell('Billing', theme), dataCell(profile.billingFrequency, theme)],
    [dataCell('Credit Limit', theme), dataCell(formatEuro(profile.creditLimit), theme)],
    [dataCell('Outstanding', theme), dataCell(formatEuro(profile.outstandingInvoices), theme, { color: profile.outstandingInvoices > 0 ? theme.negative : theme.positive })],
  ];

  slide.addTable(contractRows, {
    x: 4.8,
    y: colY + 0.35,
    w: 3.8,
    colW: [2.2, 1.6],
    rowH: 0.28,
    border: { type: 'solid', pt: 0.5, color: theme.border },
  });

  // Column 3: Contact & Modules
  slide.addText('PRIMARY CONTACT', {
    x: 9.1,
    y: colY,
    w: 3.7,
    h: 0.3,
    fontSize: 8,
    fontFace: theme.font,
    color: theme.muted,
    bold: true,
  });

  slide.addText(
    [
      { text: profile.primaryContact.name, options: { fontSize: 10, bold: true, color: theme.text } },
      { text: `\n${profile.primaryContact.role}`, options: { fontSize: 9, color: theme.textSec } },
      { text: `\n${profile.primaryContact.email}`, options: { fontSize: 8, color: theme.teal } },
      { text: `\nLast contact: ${profile.lastContactDate}`, options: { fontSize: 8, color: theme.muted } },
    ],
    {
      x: 9.1,
      y: colY + 0.35,
      w: 3.7,
      h: 1.2,
      fontFace: theme.font,
      valign: 'top',
    },
  );

  // Modules
  slide.addText(`ACTIVE MODULES (${profile.modules.length})`, {
    x: 9.1,
    y: colY + 1.7,
    w: 3.7,
    h: 0.3,
    fontSize: 8,
    fontFace: theme.font,
    color: theme.muted,
    bold: true,
  });

  slide.addText(profile.modules.join('  \u00B7  '), {
    x: 9.1,
    y: colY + 2.0,
    w: 3.7,
    h: 0.6,
    fontSize: 8,
    fontFace: theme.font,
    color: theme.teal,
  });
}

// ---------------------------------------------------------------------------
// 4. Position Assessment slide
// ---------------------------------------------------------------------------

export function addPositionSlide(
  pptx: PptxGenJS,
  plan: AccountPlanData,
  radarImg: string,
  overall: number,
  theme: SlideTheme,
): void {
  const slide = pptx.addSlide({ masterName: 'ACCOUNT_PLAN' });

  slide.addText('Position Assessment', {
    x: 0.5,
    y: 0.3,
    w: 6,
    h: 0.5,
    fontSize: 16,
    fontFace: theme.font,
    color: theme.text,
    bold: true,
  });

  slide.addText('6 strategic dimensions', {
    x: 0.5,
    y: 0.7,
    w: 6,
    h: 0.3,
    fontSize: 9,
    fontFace: theme.font,
    color: theme.muted,
  });

  // Radar image — left 40%
  slide.addImage({
    data: radarImg,
    x: 0.5,
    y: 1.3,
    w: 4.5,
    h: 4.5,
  });

  // Score bars table — right 60%
  const overallColor = overall >= 6 ? theme.positive : overall >= 4 ? theme.warning : theme.negative;
  slide.addText(`Overall: ${overall.toFixed(1)} / 10`, {
    x: 5.5,
    y: 1.3,
    w: 7,
    h: 0.4,
    fontSize: 12,
    fontFace: theme.font,
    color: overallColor,
    bold: true,
  });

  const rows: TableRow[] = [
    [headerCell('Dimension', theme), headerCell('Score', theme), headerCell('Bar', theme)],
    ...plan.positionScores.map((p) => [
      dataCell(POSITION_LABELS[p.dimension] ?? p.dimension, theme),
      dataCell(p.score.toFixed(1), theme, { bold: true, align: 'center' }),
      dataCell(barBlock(p.score, 10, theme.blue), theme),
    ]),
  ];

  slide.addTable(rows, {
    x: 5.5,
    y: 1.9,
    w: 7.3,
    colW: [2.5, 1, 3.8],
    rowH: 0.4,
    border: { type: 'solid', pt: 0.5, color: theme.border },
  });
}

// ---------------------------------------------------------------------------
// 5. Dynamics slide
// ---------------------------------------------------------------------------

export function addDynamicsSlide(
  pptx: PptxGenJS,
  plan: AccountPlanData,
  radarImg: string,
  overall: number,
  theme: SlideTheme,
): void {
  const slide = pptx.addSlide({ masterName: 'ACCOUNT_PLAN' });

  slide.addText('Client Dynamics', {
    x: 0.5,
    y: 0.3,
    w: 6,
    h: 0.5,
    fontSize: 16,
    fontFace: theme.font,
    color: theme.text,
    bold: true,
  });

  slide.addText('5 competitive forces', {
    x: 0.5,
    y: 0.7,
    w: 6,
    h: 0.3,
    fontSize: 9,
    fontFace: theme.font,
    color: theme.muted,
  });

  // Radar image — left
  slide.addImage({
    data: radarImg,
    x: 0.5,
    y: 1.3,
    w: 4.5,
    h: 4.5,
  });

  // Score bars + notes — right
  const overallColor = overall >= 6 ? theme.positive : overall >= 4 ? theme.warning : theme.negative;
  slide.addText(`Overall: ${overall.toFixed(1)} / 10`, {
    x: 5.5,
    y: 1.3,
    w: 7,
    h: 0.4,
    fontSize: 12,
    fontFace: theme.font,
    color: overallColor,
    bold: true,
  });

  const rows: TableRow[] = [
    [headerCell('Force', theme), headerCell('Score', theme), headerCell('Notes', theme)],
    ...plan.dynamicsScores.map((d) => [
      dataCell(DYNAMICS_LABELS[d.force] ?? d.force, theme),
      dataCell(d.score.toFixed(1), theme, { bold: true, align: 'center' }),
      dataCell(d.notes || '\u2014', theme, { fontSize: 7, color: theme.textSec }),
    ]),
  ];

  slide.addTable(rows, {
    x: 5.5,
    y: 1.9,
    w: 7.3,
    colW: [2.2, 0.8, 4.3],
    rowH: 0.5,
    border: { type: 'solid', pt: 0.5, color: theme.border },
  });
}

// ---------------------------------------------------------------------------
// 6. Strategic Assessment slide
// ---------------------------------------------------------------------------

export function addStrategicSlide(
  pptx: PptxGenJS,
  plan: AccountPlanData,
  theme: SlideTheme,
): void {
  const slide = pptx.addSlide({ masterName: 'ACCOUNT_PLAN' });

  slide.addText('Strategic Assessment', {
    x: 0.5,
    y: 0.3,
    w: 12.33,
    h: 0.5,
    fontSize: 16,
    fontFace: theme.font,
    color: theme.text,
    bold: true,
  });

  let y = 1.1;

  // Business Description
  slide.addText('BUSINESS DESCRIPTION', {
    x: 0.5,
    y,
    w: 12.33,
    h: 0.3,
    fontSize: 8,
    fontFace: theme.font,
    color: theme.muted,
    bold: true,
  });
  y += 0.3;

  slide.addText(plan.strategic.businessDescription || '\u2014', {
    x: 0.5,
    y,
    w: 12.33,
    h: 0.8,
    fontSize: 10,
    fontFace: theme.font,
    color: theme.textSec,
    valign: 'top',
  });
  y += 0.9;

  // Strategic Goals
  slide.addText('STRATEGIC GOALS', {
    x: 0.5,
    y,
    w: 12.33,
    h: 0.3,
    fontSize: 8,
    fontFace: theme.font,
    color: theme.muted,
    bold: true,
  });
  y += 0.3;

  slide.addText(plan.strategic.strategicGoals || '\u2014', {
    x: 0.5,
    y,
    w: 12.33,
    h: 0.8,
    fontSize: 10,
    fontFace: theme.font,
    color: theme.textSec,
    valign: 'top',
  });
  y += 0.9;

  // Main Initiatives
  slide.addText('MAIN INITIATIVES', {
    x: 0.5,
    y,
    w: 12.33,
    h: 0.3,
    fontSize: 8,
    fontFace: theme.font,
    color: theme.muted,
    bold: true,
  });
  y += 0.35;

  plan.strategic.mainInitiatives.forEach((initiative, i) => {
    slide.addText(`${i + 1}. ${initiative}`, {
      x: 0.5,
      y,
      w: 12.33,
      h: 0.35,
      fontSize: 10,
      fontFace: theme.font,
      color: theme.textSec,
      valign: 'top',
    });
    y += 0.35;
  });
}

// ---------------------------------------------------------------------------
// 7. Financial Plan slide
// ---------------------------------------------------------------------------

export function addFinancialSlide(
  pptx: PptxGenJS,
  steps: WaterfallStep[],
  waterfallImg: string,
  theme: SlideTheme,
): void {
  const slide = pptx.addSlide({ masterName: 'ACCOUNT_PLAN' });

  slide.addText('Financial Plan', {
    x: 0.5,
    y: 0.3,
    w: 6,
    h: 0.5,
    fontSize: 16,
    fontFace: theme.font,
    color: theme.text,
    bold: true,
  });

  slide.addText('Ventas recurrentes growth by driver', {
    x: 0.5,
    y: 0.7,
    w: 12.33,
    h: 0.3,
    fontSize: 9,
    fontFace: theme.font,
    color: theme.muted,
  });

  // Waterfall chart image — full width (w:12 matches source 1200×450 aspect ratio)
  slide.addImage({
    data: waterfallImg,
    x: 0.5,
    y: 1.2,
    w: 12,
    h: 4.5,
  });

  // Key figures row below
  const firstTotal = steps.find((s) => s.type === 'total');
  const lastTotal = [...steps].reverse().find((s) => s.type === 'total');
  const delta = (lastTotal?.value ?? 0) - (firstTotal?.value ?? 0);

  slide.addText(
    [
      { text: 'Current: ', options: { fontSize: 10, color: theme.muted, fontFace: theme.font } },
      { text: formatEuro(firstTotal?.value ?? 0), options: { fontSize: 10, color: theme.text, bold: true, fontFace: theme.font } },
      { text: '     Target: ', options: { fontSize: 10, color: theme.muted, fontFace: theme.font } },
      { text: formatEuro(lastTotal?.value ?? 0), options: { fontSize: 10, color: theme.text, bold: true, fontFace: theme.font } },
      { text: `     Growth: ${delta >= 0 ? '+' : ''}${formatEuro(delta)}`, options: { fontSize: 10, color: delta >= 0 ? theme.positive : theme.negative, bold: true, fontFace: theme.font } },
    ],
    {
      x: 0.5,
      y: 5.9,
      w: 12.33,
      h: 0.4,
    },
  );
}

// ---------------------------------------------------------------------------
// 10. One-pager slide (compact single slide)
// ---------------------------------------------------------------------------

export function addOnePagerSlide(
  pptx: PptxGenJS,
  plan: AccountPlanData,
  radarImg: string,
  overall: number,
  theme: SlideTheme,
): void {
  const slide = pptx.addSlide({ masterName: 'ACCOUNT_PLAN' });

  // Title row
  slide.addText(plan.accountName, {
    x: 0.5,
    y: 0.2,
    w: 8,
    h: 0.45,
    fontSize: 18,
    fontFace: theme.font,
    color: theme.text,
    bold: true,
  });

  slide.addText(`Joint Account Plan \u00B7 ${plan.accountId}`, {
    x: 8.5,
    y: 0.2,
    w: 4.33,
    h: 0.45,
    fontSize: 9,
    fontFace: theme.font,
    color: theme.muted,
    align: 'right',
  });

  // Accent bar
  slide.addShape('rect' as unknown as PptxGenJS.ShapeType, {
    x: 0.5,
    y: 0.65,
    w: 12.33,
    h: 0.04,
    fill: { color: theme.accent },
  });

  // KPI row — 4 cards
  const kpis = [
    { label: 'Ventas', value: formatEuro(plan.currentVentas), color: theme.blue },
    { label: 'SoW', value: `${plan.shareOfWallet.toFixed(0)}%`, color: theme.teal },
    { label: 'YoY', value: formatPct(plan.yoyGrowth), color: plan.yoyGrowth >= 0 ? theme.positive : theme.negative },
    { label: 'Position', value: overall.toFixed(1), color: overall >= 6 ? theme.positive : overall >= 4 ? theme.warning : theme.negative },
  ];

  const kpiW = 2.8;
  const kpiGap = 0.3;
  kpis.forEach((kpi, i) => {
    const x = 0.5 + i * (kpiW + kpiGap);
    slide.addShape('rect' as unknown as PptxGenJS.ShapeType, {
      x,
      y: 0.85,
      w: kpiW,
      h: 0.8,
      fill: { color: theme.surface },
      line: { color: theme.border, width: 0.5 },
    });
    slide.addShape('rect' as unknown as PptxGenJS.ShapeType, {
      x,
      y: 0.85,
      w: kpiW,
      h: 0.04,
      fill: { color: kpi.color },
    });
    slide.addText(kpi.label.toUpperCase(), {
      x: x + 0.15,
      y: 0.95,
      w: kpiW - 0.3,
      h: 0.2,
      fontSize: 7,
      fontFace: theme.font,
      color: theme.muted,
      bold: true,
    });
    slide.addText(kpi.value, {
      x: x + 0.15,
      y: 1.15,
      w: kpiW - 0.3,
      h: 0.4,
      fontSize: 18,
      fontFace: theme.font,
      color: kpi.color,
      bold: true,
    });
  });

  // 3-column section below KPIs
  const sectionY = 1.9;
  const colW = 4;
  const colGap = 0.16;

  // Column 1: Radar + overall
  slide.addImage({
    data: radarImg,
    x: 0.5,
    y: sectionY,
    w: 3.2,
    h: 3.2,
  });

  const overallColor = overall >= 6 ? theme.positive : overall >= 4 ? theme.warning : theme.negative;
  slide.addText(`Position: ${overall.toFixed(1)}/10`, {
    x: 0.5,
    y: sectionY + 3.3,
    w: 3.2,
    h: 0.3,
    fontSize: 9,
    fontFace: theme.font,
    color: overallColor,
    bold: true,
    align: 'center',
  });

  // Column 2: Strategic Goals
  const col2X = 0.5 + colW + colGap;
  slide.addText('STRATEGIC GOALS', {
    x: col2X,
    y: sectionY,
    w: colW,
    h: 0.25,
    fontSize: 7,
    fontFace: theme.font,
    color: theme.muted,
    bold: true,
  });

  slide.addText(plan.strategic.strategicGoals || '\u2014', {
    x: col2X,
    y: sectionY + 0.3,
    w: colW,
    h: 1.2,
    fontSize: 8,
    fontFace: theme.font,
    color: theme.textSec,
    valign: 'top',
  });

  slide.addText('INITIATIVES', {
    x: col2X,
    y: sectionY + 1.6,
    w: colW,
    h: 0.25,
    fontSize: 7,
    fontFace: theme.font,
    color: theme.muted,
    bold: true,
  });

  const initText = plan.strategic.mainInitiatives
    .map((init, i) => `${i + 1}. ${init}`)
    .join('\n');
  slide.addText(initText || '\u2014', {
    x: col2X,
    y: sectionY + 1.9,
    w: colW,
    h: 1.7,
    fontSize: 8,
    fontFace: theme.font,
    color: theme.textSec,
    valign: 'top',
  });

  // Column 3: Deals Summary
  const col3X = 0.5 + 2 * (colW + colGap);
  slide.addText('DEALS', {
    x: col3X,
    y: sectionY,
    w: colW,
    h: 0.25,
    fontSize: 7,
    fontFace: theme.font,
    color: theme.muted,
    bold: true,
  });

  const now = new Date().toISOString().split('T')[0];
  let dealY = sectionY + 0.3;
  plan.deals.slice(0, 6).forEach((deal) => {
    const isActive = deal.startDate && (!deal.endDate || deal.endDate > now);
    const isPipeline = !deal.startDate;
    const statusColor = isActive ? theme.positive : isPipeline ? theme.amber : theme.muted;
    const statusLabel = isActive ? 'Active' : isPipeline ? 'Pipeline' : 'Ended';

    slide.addText(
      [
        { text: `${statusLabel}  `, options: { fontSize: 7, color: statusColor, bold: true, fontFace: theme.font } },
        { text: deal.dealName, options: { fontSize: 8, color: theme.text, fontFace: theme.font } },
        { text: `  ${formatEuro(deal.ventas)}`, options: { fontSize: 8, color: theme.text, bold: true, fontFace: theme.font } },
      ],
      {
        x: col3X,
        y: dealY,
        w: colW,
        h: 0.55,
        valign: 'top',
      },
    );
    dealY += 0.6;
  });
}

// ---------------------------------------------------------------------------
// Utility: visual bar block text (uses Unicode block chars for inline bars)
// ---------------------------------------------------------------------------

function barBlock(value: number, max: number, _color: string): string {
  const filled = Math.round((value / max) * 20);
  return '\u2588'.repeat(filled) + '\u2591'.repeat(20 - filled) + ` ${value.toFixed(1)}`;
}
