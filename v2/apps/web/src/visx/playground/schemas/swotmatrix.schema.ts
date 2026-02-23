import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const swotmatrixSchema: ChartSchema = {
  chartType: 'swotmatrix',
  styleControls: [
    { key: 'quadrants.strengths.fill', label: 'Strengths color', category: 'Colors', type: 'color' },
    { key: 'quadrants.weaknesses.fill', label: 'Weaknesses color', category: 'Colors', type: 'color' },
    { key: 'quadrants.opportunities.fill', label: 'Opportunities color', category: 'Colors', type: 'color' },
    { key: 'quadrants.threats.fill', label: 'Threats color', category: 'Colors', type: 'color' },
    { key: 'item.fill', label: 'Item text color', category: 'Colors', type: 'color' },
    { key: 'fillOpacity', label: 'Fill opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.01 },
    { key: 'gap', label: 'Gap', category: 'Layout', type: 'number', min: 0, max: 20, step: 1 },
    { key: 'borderRadius', label: 'Border radius', category: 'Layout', type: 'number', min: 0, max: 16, step: 1 },
    { key: 'header.fontSize', label: 'Header font size', category: 'Layout', type: 'number', min: 8, max: 24, step: 1 },
    { key: 'item.fontSize', label: 'Item font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.5, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.12;

    const quadrantVariants: Variants = {
      hidden: { opacity: 0, scale: 0.92 },
      visible: (i: number) => ({
        opacity: 1,
        scale: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const itemVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: 0.4 + i * 0.06, duration, ease: 'easeOut' },
      }),
    };

    return { quadrantVariants, itemVariants };
  },
};
