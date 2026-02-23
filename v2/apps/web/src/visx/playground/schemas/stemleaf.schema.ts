import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const stemleafSchema: ChartSchema = {
  chartType: 'stemleaf',
  styleControls: [
    { key: 'stem.fill', label: 'Stem color', category: 'Colors', type: 'color' },
    { key: 'stem.fontSize', label: 'Stem font size', category: 'Layout', type: 'number', min: 8, max: 24, step: 1 },
    { key: 'leaf.fill', label: 'Leaf color', category: 'Colors', type: 'color' },
    { key: 'leaf.fontSize', label: 'Leaf font size', category: 'Layout', type: 'number', min: 8, max: 24, step: 1 },
    { key: 'divider.stroke', label: 'Divider color', category: 'Colors', type: 'color' },
    { key: 'divider.strokeWidth', label: 'Divider width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'header.fill', label: 'Header color', category: 'Colors', type: 'color' },
    { key: 'header.fontSize', label: 'Header font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'rowHeight', label: 'Row height', category: 'Layout', type: 'number', min: 16, max: 48, step: 1 },
    { key: 'stemColumnWidth', label: 'Stem column width', category: 'Layout', type: 'number', min: 20, max: 80, step: 2 },
    { key: 'leafCharWidth', label: 'Leaf char width', category: 'Layout', type: 'number', min: 8, max: 24, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2, step: 0.05 },
    { key: 'motion.stagger', label: 'Row stagger', category: 'Animation', type: 'number', min: 0, max: 0.5, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.1;

    const rowVariants: Variants = {
      hidden: { opacity: 0, x: -10 },
      visible: (i: number) => ({
        opacity: 1,
        x: 0,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const leafVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (delay: number) => ({
        opacity: 1,
        transition: { delay, duration, ease: 'easeOut' },
      }),
    };

    return { rowVariants, leafVariants };
  },
};
