import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const sectorrotationSchema: ChartSchema = {
  chartType: 'sectorrotation',
  styleControls: [
    { key: 'quadrant.leading', label: 'Leading quadrant color', category: 'Colors', type: 'color' },
    { key: 'quadrant.weakening', label: 'Weakening quadrant color', category: 'Colors', type: 'color' },
    { key: 'quadrant.lagging', label: 'Lagging quadrant color', category: 'Colors', type: 'color' },
    { key: 'quadrant.improving', label: 'Improving quadrant color', category: 'Colors', type: 'color' },
    { key: 'quadrant.bgOpacity', label: 'Quadrant bg opacity', category: 'Layout', type: 'number', min: 0, max: 0.3, step: 0.01 },
    { key: 'bubble.fillOpacity', label: 'Bubble fill opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'bubble.strokeWidth', label: 'Bubble stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'bubble.minRadius', label: 'Min bubble radius', category: 'Layout', type: 'number', min: 4, max: 20, step: 1 },
    { key: 'bubble.maxRadius', label: 'Max bubble radius', category: 'Layout', type: 'number', min: 10, max: 60, step: 1 },
    { key: 'crosshair.stroke', label: 'Crosshair color', category: 'Colors', type: 'color' },
    { key: 'sectorLabel.fill', label: 'Sector label color', category: 'Colors', type: 'color' },
    { key: 'quadrantLabel.fill', label: 'Quadrant label color', category: 'Colors', type: 'color' },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.06;

    const bubbleVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: 0.3 + i * 0.06, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: 0.8 + i * 0.04, duration, ease: 'easeOut' },
      }),
    };

    const quadrantBgVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { duration, ease: 'easeOut' },
      },
    };

    const crosshairVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { duration, ease: 'easeOut' },
      },
    };

    return { bubbleVariants, labelVariants, quadrantBgVariants, crosshairVariants };
  },
};
