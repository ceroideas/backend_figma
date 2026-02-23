import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const dotplotSchema: ChartSchema = {
  chartType: 'dotplot',
  styleControls: [
    { key: 'dotPlot.dotRadius', label: 'Dot radius', category: 'Layout', type: 'number', min: 2, max: 12, step: 1 },
    { key: 'dotPlot.lineWidth', label: 'Connector line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 4 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 0.9, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.18, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.3;
    const stagger = (params.stagger as number) ?? 0.06;
    const ease: any = [0.25, 0.1, 0.25, 1];

    const lineVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: i * stagger, duration, ease },
      }),
    };

    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: i * stagger + 0.15, duration: duration * 1.33, ease },
      }),
    };

    return { lineVariants, dotVariants };
  },
};
