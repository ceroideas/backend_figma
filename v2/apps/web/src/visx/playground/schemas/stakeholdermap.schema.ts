import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const stakeholdermapSchema: ChartSchema = {
  chartType: 'stakeholdermap',
  styleControls: [
    { key: 'dot.color', label: 'Dot color', category: 'Colors', type: 'color' },
    { key: 'dot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 2, max: 16, step: 0.5 },
    { key: 'dot.stroke', label: 'Dot stroke color', category: 'Colors', type: 'color' },
    { key: 'dot.strokeWidth', label: 'Dot stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'midpointLine.stroke', label: 'Midpoint line color', category: 'Colors', type: 'color' },
    { key: 'midpointLine.strokeWidth', label: 'Midpoint line width', category: 'Layout', type: 'number', min: 0, max: 3, step: 0.5 },
    { key: 'midpointLine.opacity', label: 'Midpoint line opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'quadrantLabels.fill', label: 'Quadrant label color', category: 'Colors', type: 'color' },
    { key: 'quadrantLabels.fontSize', label: 'Quadrant label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'label.fill', label: 'Dot label color', category: 'Colors', type: 'color' },
    { key: 'label.fontSize', label: 'Dot label font size', category: 'Layout', type: 'number', min: 7, max: 14, step: 1 },
    { key: 'axisLabel.fill', label: 'Axis label color', category: 'Colors', type: 'color' },
    { key: 'axisLabel.fontSize', label: 'Axis label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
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

    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: stagger * i + 0.35,
          duration,
          ease: [0.34, 1.56, 0.64, 1],
        },
      }),
    };

    return { dotVariants, labelVariants };
  },
};
