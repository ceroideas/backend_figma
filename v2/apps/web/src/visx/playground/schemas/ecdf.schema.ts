import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const ecdfSchema: ChartSchema = {
  chartType: 'ecdf',
  styleControls: [
    { key: 'line.strokeWidth', label: 'Line stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'dot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 1, max: 8, step: 0.5 },
    { key: 'dot.opacity', label: 'Dot opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'reference.strokeWidth', label: 'Reference line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'reference.opacity', label: 'Reference line opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3.6, step: 0.1 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.2;
    const ease: any = [0.25, 0.1, 0.25, 1];

    const clipRevealVariants: Variants = {
      hidden: { clipPath: 'inset(0 100% 0 0)' },
      visible: {
        clipPath: 'inset(0 0% 0 0)',
        transition: { duration, ease },
      },
    };

    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: (i / 30) * 1.2 + 0.1, duration, ease },
      }),
    };

    return { clipRevealVariants, dotVariants };
  },
};
