import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const stackedareaSchema: ChartSchema = {
  chartType: 'stackedarea',
  styleControls: [
    { key: 'layers.direct.fill', label: 'Direct fill color', category: 'Colors', type: 'color' },
    { key: 'layers.direct.opacity', label: 'Direct opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'layers.organic.fill', label: 'Organic fill color', category: 'Colors', type: 'color' },
    { key: 'layers.organic.opacity', label: 'Organic opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'layers.social.fill', label: 'Social fill color', category: 'Colors', type: 'color' },
    { key: 'layers.social.opacity', label: 'Social opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'layers.referral.fill', label: 'Referral fill color', category: 'Colors', type: 'color' },
    { key: 'layers.referral.opacity', label: 'Referral opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'crosshair.stroke', label: 'Crosshair color', category: 'Colors', type: 'color' },
    { key: 'crosshair.strokeWidth', label: 'Crosshair width', category: 'Layout', type: 'number', min: 0.5, max: 3, step: 0.5 },
    { key: 'legend.color', label: 'Legend text color', category: 'Colors', type: 'color' },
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

    return { clipVariants };
  },
};
