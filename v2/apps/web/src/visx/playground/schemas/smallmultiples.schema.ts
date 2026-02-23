import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const smallmultiplesSchema: ChartSchema = {
  chartType: 'smallmultiples',
  styleControls: [
    { key: 'line.stroke', label: 'Line color', category: 'Colors', type: 'color' },
    { key: 'line.strokeWidth', label: 'Line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'area.fill', label: 'Area fill color', category: 'Colors', type: 'color' },
    { key: 'area.opacity', label: 'Area opacity', category: 'Layout', type: 'number', min: 0, max: 0.5, step: 0.01 },
    { key: 'cell.border', label: 'Cell border color', category: 'Colors', type: 'color' },
    { key: 'cell.borderWidth', label: 'Cell border width', category: 'Layout', type: 'number', min: 0, max: 2, step: 0.5 },
    { key: 'cell.background', label: 'Cell background color', category: 'Colors', type: 'color' },
    { key: 'cellGrid.stroke', label: 'Cell grid color', category: 'Colors', type: 'color' },
    { key: 'categoryLabel.fill', label: 'Category label color', category: 'Colors', type: 'color' },
    { key: 'categoryLabel.fontSize', label: 'Category label font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'axisLabel.fill', label: 'Axis label color', category: 'Colors', type: 'color' },
    { key: 'grid.gap', label: 'Grid gap', category: 'Layout', type: 'number', min: 0, max: 24, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Cell stagger', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.06;

    const cellVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    const pathVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: {
        pathLength: 1,
        opacity: 1,
      },
    };

    const areaVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (cellIndex: number) => ({
        opacity: 1,
        transition: {
          duration: duration * 1.5,
          ease: 'easeOut',
          delay: cellIndex * stagger + 0.6,
        },
      }),
    };

    return { cellVariants, pathVariants, areaVariants };
  },
};
