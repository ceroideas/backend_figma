import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const quantiledotSchema: ChartSchema = {
  chartType: 'quantile-dot',
  styleControls: [
    { key: 'filledColor', label: 'Event color', category: 'Colors', type: 'color' },
    { key: 'emptyColor', label: 'No-event color', category: 'Colors', type: 'color' },
    { key: 'emptyOpacity', label: 'Empty opacity', category: 'Layout', type: 'number', min: 0.1, max: 0.8, step: 0.05 },
    { key: 'dotGap', label: 'Dot gap', category: 'Layout', type: 'number', min: 1, max: 8, step: 0.5 },
    { key: 'scenarioGap', label: 'Scenario gap', category: 'Layout', type: 'number', min: 8, max: 60, step: 2 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.03, step: 0.001 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.008;
    const dotVariants: Variants = {
      hidden: { opacity: 0, scale: 0 },
      visible: (i: number) => ({
        opacity: 1,
        scale: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    return { dotVariants };
  },
};
