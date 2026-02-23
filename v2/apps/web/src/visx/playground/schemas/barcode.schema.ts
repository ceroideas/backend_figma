import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const barcodeSchema: ChartSchema = {
  chartType: 'barcode',
  styleControls: [
    { key: 'lineWidth', label: 'Line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'minOpacity', label: 'Min opacity', category: 'Colors', type: 'number', min: 0.05, max: 0.5, step: 0.05 },
    { key: 'maxOpacity', label: 'Max opacity', category: 'Colors', type: 'number', min: 0.5, max: 1, step: 0.05 },
    { key: 'axisLabel.fontSize', label: 'Axis label size', category: 'Layout', type: 'number', min: 7, max: 14, step: 1 },
    { key: 'baseline.strokeWidth', label: 'Baseline stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 0.9, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.06, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.3;
    const stagger = (params.stagger as number) ?? 0.02;

    const lineVariants: Variants = {
      hidden: { opacity: 0, scaleY: 0 },
      visible: (i: number) => ({
        opacity: 1,
        scaleY: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    const axisVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { delay: 0.8, duration },
      },
    };

    return { lineVariants, axisVariants };
  },
};
