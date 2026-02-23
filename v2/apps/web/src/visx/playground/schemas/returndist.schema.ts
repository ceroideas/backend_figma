import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const returndistSchema: ChartSchema = {
  chartType: 'returndist',
  styleControls: [
    { key: 'bar.fill', label: 'Bar fill color', category: 'Colors', type: 'color' },
    { key: 'bar.stroke', label: 'Bar stroke color', category: 'Colors', type: 'color' },
    { key: 'normalCurve.stroke', label: 'Normal curve color', category: 'Colors', type: 'color' },
    { key: 'varLine.stroke', label: 'VaR line color', category: 'Colors', type: 'color' },
    { key: 'zeroLine.stroke', label: 'Zero line color', category: 'Colors', type: 'color' },
    { key: 'bar.fillOpacity', label: 'Bar fill opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'bar.strokeWidth', label: 'Bar stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'normalCurve.strokeWidth', label: 'Normal curve width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'varLine.strokeWidth', label: 'VaR line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 200, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.2, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.06;
    const barVariants: Variants = {
      hidden: { scaleY: 0, opacity: 0 },
      visible: (i: number) => ({
        scaleY: 1,
        opacity: 1,
        transition: {
          delay: stagger * i,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };
    const curveClipVariants: Variants = {
      hidden: { width: 0 },
      visible: { width: '100%' },
    };
    const varLineVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: {
          delay: 1.8,
          duration,
          ease: 'easeOut',
        },
      },
    };
    const statsVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: {
          delay: 2.0,
          duration,
          ease: 'easeOut',
        },
      },
    };
    return { barVariants, curveClipVariants, varLineVariants, statsVariants };
  },
};
