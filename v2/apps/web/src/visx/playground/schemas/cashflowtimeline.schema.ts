import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const cashflowtimelineSchema: ChartSchema = {
  chartType: 'cashflowtimeline',
  styleControls: [
    { key: 'bar.positiveColor', label: 'Positive bar color', category: 'Colors', type: 'color' },
    { key: 'bar.negativeColor', label: 'Negative bar color', category: 'Colors', type: 'color' },
    { key: 'zeroLine.stroke', label: 'Zero line color', category: 'Colors', type: 'color' },
    { key: 'breakevenLine.stroke', label: 'Breakeven line color', category: 'Colors', type: 'color' },
    { key: 'bar.barRadius', label: 'Bar corner radius', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'bar.barOpacity', label: 'Bar opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'zeroLine.strokeWidth', label: 'Zero line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'breakevenLine.strokeWidth', label: 'Breakeven line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'npvAnnotation.fontSize', label: 'NPV annotation font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'valueLabel.fontSize', label: 'Value label font size', category: 'Layout', type: 'number', min: 7, max: 14, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.24, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.08;
    const ease: [number, number, number, number] = [0.25, 0.1, 0.25, 1];
    const barVariants: Variants = {
      hidden: { scaleY: 0 },
      visible: (i: number) => ({
        scaleY: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease,
        },
      }),
    };
    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: i * stagger + 0.3,
          duration,
          ease: 'easeOut',
        },
      }),
    };
    const annotationVariants: Variants = {
      hidden: { opacity: 0, y: -8 },
      visible: {
        opacity: 1,
        y: 0,
        transition: {
          delay: 1.0,
          duration,
          ease,
        },
      },
    };
    return { barVariants, labelVariants, annotationVariants };
  },
};
