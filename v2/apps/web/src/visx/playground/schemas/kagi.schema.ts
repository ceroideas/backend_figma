import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const kagiSchema: ChartSchema = {
  chartType: 'kagi',
  styleControls: [
    { key: 'yang.color', label: 'Yang (bullish) color', category: 'Colors', type: 'color' },
    { key: 'yang.strokeWidth', label: 'Yang stroke width', category: 'Layout', type: 'number', min: 0.5, max: 8, step: 0.5 },
    { key: 'yin.color', label: 'Yin (bearish) color', category: 'Colors', type: 'color' },
    { key: 'yin.strokeWidth', label: 'Yin stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'connector.strokeWidth', label: 'Connector stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'legend.fontSize', label: 'Legend font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'legend.dotSize', label: 'Legend dot size', category: 'Layout', type: 'number', min: 4, max: 16, step: 1 },
    { key: 'legend.gap', label: 'Legend item gap', category: 'Layout', type: 'number', min: 8, max: 48, step: 2 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 0.9, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.9, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.3;
    const stagger = (params.stagger as number) ?? 0.3;

    const segmentVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: (i: number) => ({
        pathLength: 1,
        opacity: 1,
        transition: {
          pathLength: {
            duration,
            ease: [0.25, 0.1, 0.25, 1],
            delay: i * stagger,
          },
          opacity: {
            duration: duration * 0.5,
            delay: i * stagger,
          },
        },
      }),
    };

    const connectorVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: (i: number) => ({
        pathLength: 1,
        opacity: 1,
        transition: {
          pathLength: {
            duration: duration * 0.5,
            ease: [0.25, 0.1, 0.25, 1],
            delay: i * stagger + 0.25,
          },
          opacity: {
            duration: duration * 0.33,
            delay: i * stagger + 0.25,
          },
        },
      }),
    };

    return { segmentVariants, connectorVariants };
  },
};
