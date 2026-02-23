import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const strategymapSchema: ChartSchema = {
  chartType: 'strategymap',
  styleControls: [
    { key: 'laneColors.financial', label: 'Financial lane', category: 'Colors', type: 'color' },
    { key: 'laneColors.customer', label: 'Customer lane', category: 'Colors', type: 'color' },
    { key: 'laneColors.process', label: 'Process lane', category: 'Colors', type: 'color' },
    { key: 'laneColors.learning', label: 'Learning lane', category: 'Colors', type: 'color' },
    { key: 'arrow.stroke', label: 'Arrow color', category: 'Colors', type: 'color' },
    { key: 'laneFillOpacity', label: 'Lane fill opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.01 },
    { key: 'laneBorderOpacity', label: 'Lane border opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.01 },
    { key: 'node.width', label: 'Node width', category: 'Layout', type: 'number', min: 40, max: 160, step: 1 },
    { key: 'node.height', label: 'Node height', category: 'Layout', type: 'number', min: 20, max: 80, step: 1 },
    { key: 'node.rx', label: 'Node corner radius', category: 'Layout', type: 'number', min: 0, max: 24, step: 1 },
    { key: 'node.fillOpacity', label: 'Node fill opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.01 },
    { key: 'node.strokeWidth', label: 'Node stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'arrow.strokeWidth', label: 'Arrow stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'arrow.opacity', label: 'Arrow opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.5, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.12;

    const laneVariants: Variants = {
      hidden: { opacity: 0, x: -30 },
      visible: (i: number) => ({
        opacity: 1,
        x: 0,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const nodeVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: 0.5 + i * 0.06, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const arrowVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: (i: number) => ({
        pathLength: 1,
        opacity: 1,
        transition: {
          pathLength: { delay: 0.9 + i * 0.04, duration, ease: [0.25, 0.1, 0.25, 1] },
          opacity: { delay: 0.9 + i * 0.04, duration },
        },
      }),
    };

    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: 0.6 + i * 0.06, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    return { laneVariants, nodeVariants, arrowVariants, labelVariants };
  },
};
