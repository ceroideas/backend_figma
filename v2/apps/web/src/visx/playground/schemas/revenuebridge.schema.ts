import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const revenuebridgeSchema: ChartSchema = {
  chartType: 'revenuebridge',
  styleControls: [
    { key: 'bar.positiveColor', label: 'Positive bar color', category: 'Colors', type: 'color' },
    { key: 'bar.negativeColor', label: 'Negative bar color', category: 'Colors', type: 'color' },
    { key: 'bar.totalColor', label: 'Total bar color', category: 'Colors', type: 'color' },
    { key: 'connector.stroke', label: 'Connector line color', category: 'Colors', type: 'color' },
    { key: 'label.valueColor', label: 'Value label color', category: 'Colors', type: 'color' },
    { key: 'label.pctColor', label: 'Percent label color', category: 'Colors', type: 'color' },
    { key: 'bar.barRadius', label: 'Corner radius', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'bar.barOpacity', label: 'Bar opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'connector.strokeWidth', label: 'Connector width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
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
    const stagger = (params.stagger as number) ?? 0.09;
    const barVariants: Variants = {
      hidden: (baseline: 'top' | 'bottom') => ({
        scaleY: 0,
        transformOrigin: baseline === 'top' ? 'top' : 'bottom',
      }),
      visible: ([i, baseline]: [number, 'top' | 'bottom']) => ({
        scaleY: 1,
        transformOrigin: baseline === 'top' ? 'top' : 'bottom',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    const connectorVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: i * stagger + 0.3, duration, ease: 'easeOut' },
      }),
    };
    return { barVariants, connectorVariants };
  },
};
