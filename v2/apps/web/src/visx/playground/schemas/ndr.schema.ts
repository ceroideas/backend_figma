import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const ndrSchema: ChartSchema = {
  chartType: 'ndr',
  styleControls: [
    { key: 'layers.grossRetention.fill', label: 'Gross retention color', category: 'Colors', type: 'color' },
    { key: 'layers.expansion.fill', label: 'Expansion color', category: 'Colors', type: 'color' },
    { key: 'contraction.fill', label: 'Contraction color', category: 'Colors', type: 'color' },
    { key: 'ndrLine.stroke', label: 'NDR line color', category: 'Colors', type: 'color' },
    { key: 'layers.grossRetention.opacity', label: 'Retention opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'layers.expansion.opacity', label: 'Expansion opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'contraction.opacity', label: 'Contraction opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'ndrLine.strokeWidth', label: 'NDR line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 5, step: 0.1 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.8;
    const clipVariants: Variants = {
      hidden: { width: 0 },
      visible: { width: '100%' },
    };
    const fadeVariants: Variants = {
      hidden: { opacity: 0, x: -10 },
      visible: {
        opacity: 1,
        x: 0,
        transition: { delay: 1.0, duration, ease: 'easeOut' },
      },
    };
    return { clipVariants, fadeVariants };
  },
};
