import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const footballfieldSchema: ChartSchema = {
  chartType: 'footballfield',
  styleControls: [
    { key: 'bar.height', label: 'Bar height', category: 'Layout', type: 'number', min: 12, max: 48, step: 1 },
    { key: 'bar.borderRadius', label: 'Bar border radius', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'bar.opacity', label: 'Bar opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'midpoint.radius', label: 'Midpoint radius', category: 'Layout', type: 'number', min: 2, max: 12, step: 1 },
    { key: 'midpoint.strokeWidth', label: 'Midpoint stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'referenceLine.strokeWidth', label: 'Reference line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'legend.fontSize', label: 'Legend font size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'legend.dotSize', label: 'Legend dot size', category: 'Layout', type: 'number', min: 4, max: 16, step: 1 },
    { key: 'legend.gap', label: 'Legend gap', category: 'Layout', type: 'number', min: 8, max: 40, step: 2 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 240, step: 4 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.8, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.1;
    const ease: any = [0.25, 0.1, 0.25, 1];

    const barVariants: Variants = {
      hidden: { scaleX: 0, transformOrigin: 'center' },
      visible: (i: number) => ({
        scaleX: 1,
        transformOrigin: 'center',
        transition: { delay: i * stagger, duration, ease },
      }),
    };

    const midpointVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: i * stagger + 0.3, duration, ease: 'easeOut' },
      }),
    };

    const lineVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { delay: 0.5, duration },
      },
    };

    return { barVariants, midpointVariants, lineVariants };
  },
};
