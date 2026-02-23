import type { ChartMeta } from '@core/types';
import type { ChartRecommendation } from '@core/types/recommendation';
import { toExportRows } from './AccretionDilutionChart.data';

export const meta: ChartMeta = {
  id: 'accretiondilution',
  category: 'bar-chart',
  comparison: ['item'],
  title: 'EPS Impact Analysis',
  subtitle: 'Accretion/dilution analysis across synergy scenarios',
  componentName: 'AccretionDilutionChart',
  getData: toExportRows,
  order: 230,
  tamboDescription: 'Compares standalone EPS against pro forma EPS with and without synergies across multiple deal scenarios, highlighting whether a transaction is accretive or dilutive to earnings per share. Ideal for M&A deal analysis with categorical synergy scenarios.',
  tags: ['finance', 'deal'],
  recommendation: {
    intents: ['compare', 'deviation'],
    shapes: ['categorical', 'multi-series'],
    minItems: 2,
    maxItems: 10,
    complexity: 2,
    renderAs: 'bar',
  },
};
