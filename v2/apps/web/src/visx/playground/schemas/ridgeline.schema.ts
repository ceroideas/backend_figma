import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const ridgelineSchema: ChartSchema = {
  chartType: 'ridgeline',
  styleControls: [
    { key: 'fillColor', label: 'Fill color', category: 'Colors', type: 'color' },
    { key: 'strokeColor', label: 'Stroke color', category: 'Colors', type: 'color' },
    { key: 'backgroundFill', label: 'Background color', category: 'Colors', type: 'color' },
    { key: 'labelColor', label: 'Label color', category: 'Colors', type: 'color' },
    { key: 'fillOpacity', label: 'Fill opacity', category: 'Layout', type: 'number', min: 0.05, max: 1, step: 0.05 },
    { key: 'strokeWidth', label: 'Stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'rowOverlap', label: 'Row overlap', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'labelFontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.5, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.7;
    const stagger = (params.stagger as number) ?? 0.1;
    const ridgeVariants: Variants = {
      hidden: { opacity: 0, y: 30 },
      visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: {
          delay: i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };
    return { ridgeVariants };
  },
};
