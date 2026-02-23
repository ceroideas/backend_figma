import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const histogramSchema: ChartSchema = {
  chartType: 'histogram',
  styleControls: [
    { key: 'bar.fill', label: 'Bar color', category: 'Colors', type: 'color' },
    { key: 'bar.stroke', label: 'Bar stroke color', category: 'Colors', type: 'color' },
    { key: 'bar.fillOpacity', label: 'Bar fill opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'bar.strokeOpacity', label: 'Bar stroke opacity', category: 'Colors', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'bar.strokeWidth', label: 'Bar stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'bar.borderRadius', label: 'Corner radius', category: 'Layout', type: 'number', min: 0, max: 16, step: 1 },
    { key: 'meanLine.stroke', label: 'Mean line color', category: 'Colors', type: 'color' },
    { key: 'meanLine.strokeWidth', label: 'Mean line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'medianLine.stroke', label: 'Median line color', category: 'Colors', type: 'color' },
    { key: 'medianLine.strokeWidth', label: 'Median line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.09, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.03;

    const barVariants: Variants = {
      hidden: { scaleY: 0, transformOrigin: 'bottom' },
      visible: (i: number) => ({
        scaleY: 1,
        transformOrigin: 'bottom',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    return { barVariants };
  },
};
