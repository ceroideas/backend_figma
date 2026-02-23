import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const factorattributionSchema: ChartSchema = {
  chartType: 'factorattribution',
  styleControls: [
    { key: 'barHeight', label: 'Bar height', category: 'Layout', type: 'number', min: 12, max: 48, step: 1 },
    { key: 'barGap', label: 'Bar gap', category: 'Layout', type: 'number', min: 0, max: 20, step: 1 },
    { key: 'barRadius', label: 'Bar corner radius', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'totalBar.fillOpacity', label: 'Total bar opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'totalBar.strokeWidth', label: 'Total bar stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'zeroLine.strokeWidth', label: 'Zero line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'valueLabel.fontSize', label: 'Value label size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'factorLabel.fontSize', label: 'Factor label size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 4 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 4 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.8, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.18, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.06;
    const ease: any = [0.25, 0.1, 0.25, 1];

    const barVariants: Variants = {
      hidden: { scaleX: 0, opacity: 0 },
      visible: (i: number) => ({
        scaleX: 1,
        opacity: 1,
        transition: { delay: stagger * i, duration, ease },
      }),
    };

    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: stagger * i + 0.3, duration, ease: 'easeOut' },
      }),
    };

    return { barVariants, labelVariants };
  },
};
