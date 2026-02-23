import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const parliamentSchema: ChartSchema = {
  chartType: 'parliament',
  styleControls: [
    { key: 'seatRadius', label: 'Seat radius', category: 'Layout', type: 'number', min: 2, max: 12, step: 0.5 },
    { key: 'seatOpacity', label: 'Seat opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.05, max: 2, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.1, step: 0.002 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.25;
    const stagger = (params.stagger as number) ?? 0.012;
    const seatVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: i * stagger, duration, ease: [0.34, 1.56, 0.64, 1] },
      }),
    };
    const legendVariants: Variants = {
      hidden: { opacity: 0, y: 8 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { delay: 1.0, duration, ease: 'easeOut' },
      },
    };
    return { seatVariants, legendVariants };
  },
};
