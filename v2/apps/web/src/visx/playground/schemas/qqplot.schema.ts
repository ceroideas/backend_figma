import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const qqplotSchema: ChartSchema = {
  chartType: 'qqplot',
  styleControls: [
    { key: 'dot.color', label: 'Dot color', category: 'Colors', type: 'color' },
    { key: 'dot.stroke', label: 'Dot stroke color', category: 'Colors', type: 'color' },
    { key: 'referenceLine.color', label: 'Reference line color', category: 'Colors', type: 'color' },
    { key: 'dot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 1, max: 10, step: 0.5 },
    { key: 'dot.opacity', label: 'Dot opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'dot.strokeWidth', label: 'Dot stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'referenceLine.strokeWidth', label: 'Reference line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'referenceLine.opacity', label: 'Reference line opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.2, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.35;
    const stagger = (params.stagger as number) ?? 0.06;
    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: stagger * i,
          duration,
          ease: [0.34, 1.56, 0.64, 1],
        },
      }),
    };
    const lineDrawVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: {
        pathLength: 1,
        opacity: 1,
        transition: {
          duration,
          ease: [0.34, 1.56, 0.64, 1],
        },
      },
    };
    return { dotVariants, lineDrawVariants };
  },
};
