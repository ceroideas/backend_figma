import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const milestoneSchema: ChartSchema = {
  chartType: 'milestone',
  styleControls: [
    { key: 'milestone.completeFill', label: 'Complete milestone color', category: 'Colors', type: 'color' },
    { key: 'milestone.upcomingStroke', label: 'Upcoming milestone color', category: 'Colors', type: 'color' },
    { key: 'todayMarker.stroke', label: 'Today marker color', category: 'Colors', type: 'color' },
    { key: 'timelineTrack.stroke', label: 'Track color', category: 'Colors', type: 'color' },
    { key: 'phaseBand.height', label: 'Phase band height', category: 'Layout', type: 'number', min: 12, max: 60, step: 2 },
    { key: 'phaseBand.opacity', label: 'Phase band opacity', category: 'Layout', type: 'number', min: 0.05, max: 0.5, step: 0.01 },
    { key: 'milestone.size', label: 'Milestone size', category: 'Layout', type: 'number', min: 3, max: 16, step: 1 },
    { key: 'milestone.strokeWidth', label: 'Milestone stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'timelineTrack.strokeWidth', label: 'Track stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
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
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.15;
    const phaseVariants: Variants = {
      hidden: { scaleX: 0, transformOrigin: 'left' },
      visible: (i: number) => ({
        scaleX: 1,
        transformOrigin: 'left',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    const diamondVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: 0.6 + i * 0.08, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    const labelVariants: Variants = {
      hidden: { opacity: 0, y: 4 },
      visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: { delay: 0.7 + i * 0.08, duration, ease: 'easeOut' },
      }),
    };
    const todayVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { delay: 1.2, duration, ease: 'easeOut' },
      },
    };
    return { phaseVariants, diamondVariants, labelVariants, todayVariants };
  },
};
