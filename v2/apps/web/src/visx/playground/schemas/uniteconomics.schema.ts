import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const uniteconomicsSchema: ChartSchema = {
  chartType: 'uniteconomics',
  styleControls: [
    { key: 'ltvColor', label: 'LTV color', category: 'Colors', type: 'color' },
    { key: 'cacColor', label: 'CAC color', category: 'Colors', type: 'color' },
    { key: 'ratioColor', label: 'Ratio color', category: 'Colors', type: 'color' },
    { key: 'paybackColor', label: 'Payback color', category: 'Colors', type: 'color' },
    { key: 'label.fill', label: 'Label color', category: 'Colors', type: 'color' },
    { key: 'label.mutedFill', label: 'Muted label color', category: 'Colors', type: 'color' },
    { key: 'barWidth', label: 'Bar width', category: 'Layout', type: 'number', min: 20, max: 160, step: 4 },
    { key: 'barRadius', label: 'Bar radius', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'barOpacity', label: 'Bar opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'label.smallFontSize', label: 'Small label font size', category: 'Layout', type: 'number', min: 6, max: 14, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.5, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.15;

    const barVariants: Variants = {
      hidden: { scaleY: 0, transformOrigin: 'bottom' },
      visible: (i: number) => ({
        scaleY: 1,
        transformOrigin: 'bottom',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const fadeVariants: Variants = {
      hidden: { opacity: 0, y: 10 },
      visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: { delay: 0.4 + i * 0.08, duration, ease: 'easeOut' },
      }),
    };

    return { barVariants, fadeVariants };
  },
};
