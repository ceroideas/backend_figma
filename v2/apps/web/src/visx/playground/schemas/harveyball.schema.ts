import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const harveyballSchema: ChartSchema = {
  chartType: 'harveyball',
  styleControls: [
    { key: 'ball.fillColor', label: 'Fill color', category: 'Colors', type: 'color' },
    { key: 'ball.emptyColor', label: 'Empty color', category: 'Colors', type: 'color' },
    { key: 'ball.strokeColor', label: 'Stroke color', category: 'Colors', type: 'color' },
    { key: 'ball.radius', label: 'Ball radius', category: 'Layout', type: 'number', min: 6, max: 32, step: 1 },
    { key: 'ball.strokeWidth', label: 'Stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'cell.colSpacing', label: 'Column spacing', category: 'Layout', type: 'number', min: 40, max: 160, step: 4 },
    { key: 'cell.rowSpacing', label: 'Row spacing', category: 'Layout', type: 'number', min: 24, max: 100, step: 4 },
    { key: 'rowLabel.fontSize', label: 'Row label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'columnHeader.fontSize', label: 'Column header font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 200, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.2, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.18, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.06;

    const ballVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    return { ballVariants };
  },
};
