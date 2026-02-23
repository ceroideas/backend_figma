import type { ChartSchema } from '../playground.types';

export const drawdownSchema: ChartSchema = {
  chartType: 'drawdown',
  styleControls: [
    { key: 'area.fillOpacity', label: 'Area fill opacity', category: 'Colors', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'area.lineWidth', label: 'Line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'maxZone.fillOpacity', label: 'Max drawdown opacity', category: 'Colors', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'annotation.dotRadius', label: 'Annotation dot radius', category: 'Layout', type: 'number', min: 2, max: 12, step: 1 },
    { key: 'annotation.fontSize', label: 'Annotation font size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'zeroLine.strokeWidth', label: 'Zero line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 5.4, step: 0.1 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.8;
    const ease: any = [0.25, 0.1, 0.25, 1];

    // DrawdownChart uses a Transition (not Variants) for clipPath animation
    // Return empty object as the chart doesn't use variant-based animation
    return {};
  },
};
