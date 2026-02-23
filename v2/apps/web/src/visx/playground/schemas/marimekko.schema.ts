import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const marimekkoSchema: ChartSchema = {
  chartType: 'marimekko',
  styleControls: [
    { key: 'cell.stroke', label: 'Cell border color', category: 'Colors', type: 'color' },
    { key: 'cell.strokeWidth', label: 'Cell border width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'cell.borderRadius', label: 'Cell corner radius', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.04;
    const rectVariants: Variants = {
      hidden: { scaleY: 0, scaleX: 0, opacity: 0, transformOrigin: 'bottom left' },
      visible: (i: number) => ({
        scaleY: 1,
        scaleX: 1,
        opacity: 1,
        transformOrigin: 'bottom left',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    return { rectVariants };
  },
};
