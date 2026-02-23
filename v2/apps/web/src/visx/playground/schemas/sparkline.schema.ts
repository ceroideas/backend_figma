import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const sparklineSchema: ChartSchema = {
  chartType: 'sparkline',
  styleControls: [
    { key: 'colors.up', label: 'Up color', category: 'Colors', type: 'color' },
    { key: 'colors.down', label: 'Down color', category: 'Colors', type: 'color' },
    { key: 'sparkline.strokeWidth', label: 'Line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'sparkline.areaOpacity', label: 'Area opacity', category: 'Layout', type: 'number', min: 0, max: 0.5, step: 0.01 },
    { key: 'cell.background', label: 'Cell background', category: 'Colors', type: 'color' },
    { key: 'cell.border', label: 'Cell border color', category: 'Colors', type: 'color' },
    { key: 'cell.borderWidth', label: 'Cell border width', category: 'Layout', type: 'number', min: 0, max: 3, step: 0.5 },
    { key: 'label.color', label: 'Label color', category: 'Colors', type: 'color' },
    { key: 'label.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'value.color', label: 'Value color', category: 'Colors', type: 'color' },
    { key: 'value.fontSize', label: 'Value font size', category: 'Layout', type: 'number', min: 12, max: 32, step: 1 },
    { key: 'grid.gap', label: 'Grid gap', category: 'Layout', type: 'number', min: 4, max: 32, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 4, step: 0.1 },
    { key: 'motion.stagger', label: 'Cell stagger', category: 'Animation', type: 'number', min: 0, max: 0.5, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.5;
    const stagger = (params.stagger as number) ?? 0.1;

    const pathVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: {
        pathLength: 1,
        opacity: 1,
      },
    };

    const areaVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (index: number) => ({
        opacity: 1,
        transition: {
          duration: duration * 0.53,
          ease: 'easeOut',
          delay: index * stagger + 0.5,
        },
      }),
    };

    return { pathVariants, areaVariants };
  },
};
