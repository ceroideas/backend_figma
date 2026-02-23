import type { ChartSchema } from '../playground.types';
import type { Variants, Transition } from 'framer-motion';

export const areabumpSchema: ChartSchema = {
  chartType: 'areabump',
  styleControls: [
    { key: 'stream.fillOpacity', label: 'Stream fill opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'stream.strokeOpacity', label: 'Stream stroke opacity', category: 'Colors', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'stream.strokeWidth', label: 'Stream stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'label.fontWeight', label: 'Label font weight', category: 'Layout', type: 'number', min: 300, max: 700, step: 100 },
    { key: 'label.offset', label: 'Label offset', category: 'Layout', type: 'number', min: 0, max: 32, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 4 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 4 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 4.5, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.18, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.5;

    const streamVariants: Variants = {
      hidden: { width: 0 },
      visible: { width: '100%' },
    };

    const streamTransition: Transition = {
      duration,
      ease: [0.25, 0.1, 0.25, 1],
    };

    return { streamVariants, streamTransition };
  },
};
