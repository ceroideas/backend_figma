import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const benchmarkingSchema: ChartSchema = {
  chartType: 'benchmarking',
  styleControls: [
    { key: 'peerBand.opacity', label: 'Band opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'peerBand.height', label: 'Band height', category: 'Layout', type: 'number', min: 4, max: 32, step: 1 },
    { key: 'medianTick.strokeWidth', label: 'Median tick width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'medianTick.height', label: 'Median tick height', category: 'Layout', type: 'number', min: 8, max: 40, step: 1 },
    { key: 'yourDot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 2, max: 16, step: 1 },
    { key: 'yourDot.strokeWidth', label: 'Dot stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
    { key: 'metricLabel.fontSize', label: 'Metric label size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'valueLabel.fontSize', label: 'Value label size', category: 'Layout', type: 'number', min: 7, max: 14, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 200, step: 4 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.1;

    const bandVariants: Variants = {
      hidden: { scaleX: 0, opacity: 0 },
      visible: (i: number) => ({
        scaleX: 1,
        opacity: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: 0.6 + i * 0.08, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const labelVariants: Variants = {
      hidden: { opacity: 0, x: -8 },
      visible: (i: number) => ({
        opacity: 1,
        x: 0,
        transition: { delay: 0.3 + i * 0.08, duration, ease: 'easeOut' },
      }),
    };

    return { bandVariants, dotVariants, labelVariants };
  },
};
