import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const efficientfrontierSchema: ChartSchema = {
  chartType: 'efficientfrontier',
  styleControls: [
    { key: 'dot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 1, max: 10, step: 0.5 },
    { key: 'dot.frontierRadius', label: 'Frontier dot radius', category: 'Layout', type: 'number', min: 1, max: 12, step: 0.5 },
    { key: 'dot.tangencyRadius', label: 'Tangency dot radius', category: 'Layout', type: 'number', min: 2, max: 20, step: 1 },
    { key: 'dot.opacity', label: 'Dot opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'dot.frontierOpacity', label: 'Frontier dot opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'frontier.strokeWidth', label: 'Frontier line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'cml.strokeWidth', label: 'CML line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.2, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.09, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.03;
    const ease: any = [0.25, 0.1, 0.25, 1];

    const dotVariants: Variants = {
      hidden: { opacity: 0, scale: 0 },
      visible: (i: number) => ({
        opacity: 1,
        scale: 1,
        transition: { delay: i * stagger, duration, ease },
      }),
    };

    const lineDrawVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: {
        pathLength: 1,
        opacity: 1,
        transition: { delay: 0.6, duration, ease },
      },
    };

    const cmlVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: {
        pathLength: 1,
        opacity: 1,
        transition: { delay: 1.5, duration, ease },
      },
    };

    return { dotVariants, lineDrawVariants, cmlVariants };
  },
};
