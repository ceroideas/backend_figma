import type { ChartSchema } from '../playground.types';
import type { Variants, Transition } from 'framer-motion';

export const confidencebandSchema: ChartSchema = {
  chartType: 'confidence-band',
  styleControls: [
    { key: 'dot.fill', label: 'Dot color', category: 'Colors', type: 'color' },
    { key: 'line.stroke', label: 'Line color', category: 'Colors', type: 'color' },
    { key: 'grid.stroke', label: 'Grid color', category: 'Colors', type: 'color' },
    { key: 'dot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 2, max: 10, step: 0.5 },
    { key: 'dot.opacity', label: 'Dot opacity', category: 'Layout', type: 'number', min: 0.2, max: 1, step: 0.05 },
    { key: 'line.strokeWidth', label: 'Line width', category: 'Layout', type: 'number', min: 1, max: 5, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.1, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.02;
    const dotVariants: Variants = {
      hidden: { opacity: 0, scale: 0 },
      visible: (i: number) => ({
        opacity: 1,
        scale: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    const clipTransition: Transition = { duration: duration * 3, ease: [0.25, 0.1, 0.25, 1] };
    const bandVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: 0.3 + i * 0.15, duration: 0.8, ease: 'easeOut' },
      }),
    };
    return { dotVariants, clipTransition, bandVariants };
  },
};
