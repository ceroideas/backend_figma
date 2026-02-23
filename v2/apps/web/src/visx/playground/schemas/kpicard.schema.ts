import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const kpicardSchema: ChartSchema = {
  chartType: 'kpicard',
  styleControls: [
    { key: 'card.strokeWidth', label: 'Card border width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'card.padding', label: 'Card padding', category: 'Layout', type: 'number', min: 4, max: 32, step: 1 },
    { key: 'kpiValue.fontSize', label: 'KPI value font size', category: 'Layout', type: 'number', min: 14, max: 48, step: 1 },
    { key: 'kpiLabel.fontSize', label: 'KPI label font size', category: 'Layout', type: 'number', min: 7, max: 16, step: 1 },
    { key: 'delta.fontSize', label: 'Delta font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'sparkline.stroke', label: 'Sparkline color', category: 'Colors', type: 'color' },
    { key: 'sparkline.strokeWidth', label: 'Sparkline stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'sparkline.opacity', label: 'Sparkline opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'targetBar.height', label: 'Target bar height', category: 'Layout', type: 'number', min: 1, max: 10, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.35, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.45;
    const stagger = (params.stagger as number) ?? 0.1;

    const cardVariants: Variants = {
      hidden: { opacity: 0, y: 12 },
      visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const sparklineVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: (i: number) => ({
        pathLength: 1,
        opacity: 1,
        transition: { delay: 0.3 + i * 0.1, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const valueVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: 0.15 + i * 0.1, duration, ease: 'easeOut' },
      }),
    };

    return { cardVariants, sparklineVariants, valueVariants };
  },
};
