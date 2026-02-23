/**
 * Main entry point for Account Plan PPTX export.
 * Lazy-imports pptxgenjs for code-splitting.
 */
import type { AccountPlanData, AccountProfile, WaterfallStep } from '../types';
import type { ThemeTokens } from '@core/theme/themeTypes';
import { POSITION_LABELS, DYNAMICS_LABELS } from '../computations';
import {
  rasterizeSvg,
  renderRadarSvg,
  renderWaterfallSvg,
  type ChartColors,
} from './pptxCharts';
import {
  createSlideTheme,
  defineSlideMaster,
  addTitleSlide,
  addKpiSlide,
  addProfileSlide,
  addPositionSlide,
  addDynamicsSlide,
  addStrategicSlide,
  addFinancialSlide,
  addOnePagerSlide,
} from './pptxSlides';

export type PptxTemplate = 'strategic' | 'client' | 'onepager';

// ---------------------------------------------------------------------------
// Compute derived values
// ---------------------------------------------------------------------------

function computeOverall(scores: { score: number }[]): number {
  if (scores.length === 0) return 0;
  return scores.reduce((s, p) => s + p.score, 0) / scores.length;
}

function computeFinancialSteps(plan: AccountPlanData): WaterfallStep[] {
  const currentTotal = plan.financialDrivers.reduce((s, d) => s + d.currentVentas, 0);
  const steps: WaterfallStep[] = [
    { name: 'Ventas actuales', value: currentTotal, type: 'total' },
  ];
  const driverLabels: Record<string, string> = {
    organic: 'Organic',
    penetration: 'Penetration',
    upselling: 'Upselling',
    risks_jtbd: 'Risks/JTBD',
  };
  for (const d of plan.financialDrivers) {
    const delta = d.targetVentas - d.currentVentas;
    if (delta !== 0) {
      steps.push({
        name: driverLabels[d.driver] ?? d.driver,
        value: delta,
        type: delta >= 0 ? 'increase' : 'decrease',
      });
    }
  }
  const targetTotal = plan.financialDrivers.reduce((s, d) => s + d.targetVentas, 0);
  steps.push({ name: 'Ventas objetivo', value: targetTotal, type: 'total' });
  return steps;
}

// ---------------------------------------------------------------------------
// Main export function
// ---------------------------------------------------------------------------

export async function generateAccountPlanPptx(
  plan: AccountPlanData,
  profile: AccountProfile | undefined,
  template: PptxTemplate,
  tokens: ThemeTokens,
  themeName: string,
): Promise<void> {
  // Lazy-import pptxgenjs (code-splitting)
  const PptxGenJS = (await import('pptxgenjs')).default;

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = 'Anlak';
  pptx.title = `${plan.accountName} - Joint Account Plan`;

  const theme = createSlideTheme(tokens, themeName);
  defineSlideMaster(pptx, theme);

  // Pre-compute derived values
  const overallPosition = computeOverall(plan.positionScores);
  const overallDynamics = computeOverall(plan.dynamicsScores);
  const financialSteps = computeFinancialSteps(plan);

  // Chart color mapping for SVG generation
  const chartColors: ChartColors = {
    bg: tokens.colors.bg,
    surface: tokens.colors.surface,
    text: tokens.colors.textPrimary,
    textMuted: tokens.colors.textMuted,
    border: tokens.colors.border,
    font: "'Inter', sans-serif",
  };

  // Pre-rasterize chart images in parallel
  const radarSize = 400;
  const waterfallW = 1200;
  const waterfallH = 450;

  // Target placement sizes in inches (must match slide.addImage dimensions)
  const radarPlacementW = template === 'onepager' ? 3.2 : 4.5;
  const waterfallPlacementW = 12;

  const positionRadarSvg = plan.positionScores.length > 0
    ? renderRadarSvg(
        plan.positionScores.map((p) => POSITION_LABELS[p.dimension] ?? p.dimension),
        plan.positionScores.map((p) => p.score),
        10,
        tokens.colors.series.blue,
        radarSize,
        chartColors,
        radarPlacementW,
      )
    : null;

  const dynamicsRadarSvg = plan.dynamicsScores.length > 0
    ? renderRadarSvg(
        plan.dynamicsScores.map((d) => DYNAMICS_LABELS[d.force] ?? d.force),
        plan.dynamicsScores.map((d) => d.score),
        10,
        tokens.colors.series.teal,
        radarSize,
        chartColors,
        4.5,
      )
    : null;

  const waterfallSvg = financialSteps.length > 0
    ? renderWaterfallSvg(financialSteps, waterfallW, waterfallH, {
        ...chartColors,
        positive: tokens.colors.positive,
        negative: tokens.colors.negative,
        totalBar: tokens.colors.series.blue,
      }, waterfallPlacementW)
    : null;

  // Rasterize all in parallel
  const [positionRadarImg, dynamicsRadarImg, waterfallImg] = await Promise.all([
    positionRadarSvg ? rasterizeSvg(positionRadarSvg, radarSize, radarSize) : Promise.resolve(''),
    dynamicsRadarSvg ? rasterizeSvg(dynamicsRadarSvg, radarSize, radarSize) : Promise.resolve(''),
    waterfallSvg ? rasterizeSvg(waterfallSvg, waterfallW, waterfallH) : Promise.resolve(''),
  ]);

  // Assemble slides based on template
  switch (template) {
    case 'strategic':
      addTitleSlide(pptx, plan, theme);
      addKpiSlide(pptx, plan, overallPosition, theme);
      if (profile) addProfileSlide(pptx, profile, theme);
      if (positionRadarImg) addPositionSlide(pptx, plan, positionRadarImg, overallPosition, theme);
      if (dynamicsRadarImg) addDynamicsSlide(pptx, plan, dynamicsRadarImg, overallDynamics, theme);
      addStrategicSlide(pptx, plan, theme);
      if (waterfallImg) addFinancialSlide(pptx, financialSteps, waterfallImg, theme);
      break;

    case 'client':
      addTitleSlide(pptx, plan, theme);
      addKpiSlide(pptx, plan, overallPosition, theme);
      addStrategicSlide(pptx, plan, theme);
      if (waterfallImg) addFinancialSlide(pptx, financialSteps, waterfallImg, theme);
      break;

    case 'onepager':
      addOnePagerSlide(pptx, plan, positionRadarImg, overallPosition, theme);
      break;
  }

  // Generate filename and save
  const date = new Date().toISOString().slice(0, 10);
  const safeName = plan.accountName.replace(/[^a-zA-Z0-9]/g, '_');
  const filename = `${safeName}_${template}_${date}`;

  await pptx.writeFile({ fileName: filename });
}
