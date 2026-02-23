import type { ChartSchema } from '../playground.types';

export const equitycurveSchema: ChartSchema = {
  chartType: 'equitycurve',
  styleControls: [
    { key: 'nav.lineWidth', label: 'NAV line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'nav.fillOpacity', label: 'NAV fill opacity', category: 'Colors', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'nav.gradientFromOpacity', label: 'Gradient top opacity', category: 'Colors', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'nav.gradientToOpacity', label: 'Gradient bottom opacity', category: 'Colors', type: 'number', min: 0, max: 0.5, step: 0.01 },
    { key: 'drawdown.fillOpacity', label: 'Drawdown fill opacity', category: 'Colors', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'drawdown.lineWidth', label: 'Drawdown line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'divider.strokeWidth', label: 'Divider stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 5.4, step: 0.1 },
  ],
  buildVariants: (_params) => {
    // EquityCurveChart uses a Transition (not Variants) for clipPath animation
    return {};
  },
};
