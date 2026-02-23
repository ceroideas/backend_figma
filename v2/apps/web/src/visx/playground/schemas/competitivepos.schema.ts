import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const competitiveposSchema: ChartSchema = {
  chartType: 'competitivepos',
  styleControls: [
    { key: 'bubble.competitorFill', label: 'Competitor fill color', category: 'Colors', type: 'color' },
    { key: 'bubble.ownFill', label: 'Own fill color', category: 'Colors', type: 'color' },
    { key: 'crosshair.stroke', label: 'Crosshair color', category: 'Colors', type: 'color' },
    { key: 'bubble.minRadius', label: 'Bubble min radius', category: 'Layout', type: 'number', min: 4, max: 20, step: 1 },
    { key: 'bubble.maxRadius', label: 'Bubble max radius', category: 'Layout', type: 'number', min: 10, max: 80, step: 2 },
    { key: 'bubble.fillOpacity', label: 'Bubble fill opacity', category: 'Layout', type: 'number', min: 0.05, max: 0.6, step: 0.01 },
    { key: 'bubble.strokeWidth', label: 'Competitor stroke width', category: 'Layout', type: 'number', min: 1, max: 6, step: 0.5 },
    { key: 'bubble.ownStrokeWidth', label: 'Own stroke width', category: 'Layout', type: 'number', min: 1, max: 8, step: 0.5 },
    { key: 'nameLabel.fontSize', label: 'Name label font size', category: 'Layout', type: 'number', min: 7, max: 16, step: 1 },
    { key: 'crosshair.strokeWidth', label: 'Crosshair stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'crosshair.opacity', label: 'Crosshair opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.24, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.08;
    const ease: [number, number, number, number] = [0.25, 0.1, 0.25, 1];
    const axisVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { duration, ease },
      },
    };
    const bubbleVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: 0.3 + i * 0.08, duration, ease },
      }),
    };
    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: 0.5 + i * 0.08, duration, ease },
      }),
    };
    const quadrantLabelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: 0.2 + i * 0.1, duration, ease },
      }),
    };
    return { axisVariants, bubbleVariants, labelVariants, quadrantLabelVariants };
  },
};
