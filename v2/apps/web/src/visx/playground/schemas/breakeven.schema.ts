import type { ChartSchema } from '../playground.types';
import type { Variants, Transition } from 'framer-motion';

export const breakevenSchema: ChartSchema = {
  chartType: 'breakeven',
  styleControls: [
    { key: 'revenueLine.strokeWidth', label: 'Revenue line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'totalCostLine.strokeWidth', label: 'Total cost line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'fixedCostLine.strokeWidth', label: 'Fixed cost line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'profitZone.opacity', label: 'Profit zone opacity', category: 'Colors', type: 'number', min: 0.02, max: 0.5, step: 0.02 },
    { key: 'lossZone.opacity', label: 'Loss zone opacity', category: 'Colors', type: 'number', min: 0.02, max: 0.5, step: 0.02 },
    { key: 'breakevenDot.radius', label: 'Breakeven dot radius', category: 'Layout', type: 'number', min: 2, max: 12, step: 0.5 },
    { key: 'breakevenDot.strokeWidth', label: 'Breakeven dot stroke', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
    { key: 'breakevenLine.strokeWidth', label: 'Breakeven line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'annotation.fontSize', label: 'Annotation font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 100, step: 4 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 5.4, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.18, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.8;

    const clipVariants: Variants = {
      hidden: { width: 0 },
      visible: { width: '100%' },
    };

    const clipTransition: Transition = {
      duration,
      ease: [0.25, 0.1, 0.25, 1],
    };

    const zoneVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { delay: 1.5, duration, ease: 'easeOut' },
      },
    };

    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: {
        scale: 1,
        opacity: 1,
        transition: { delay: 1.6, duration, ease: [0.25, 0.1, 0.25, 1] },
      },
    };

    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { delay: 1.8, duration, ease: 'easeOut' },
      },
    };

    return { clipVariants, clipTransition, zoneVariants, dotVariants, labelVariants };
  },
};
