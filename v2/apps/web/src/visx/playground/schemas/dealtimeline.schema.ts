import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const dealtimelineSchema: ChartSchema = {
  chartType: 'dealtimeline',
  styleControls: [
    { key: 'milestone.fill', label: 'Milestone fill color', category: 'Colors', type: 'color' },
    { key: 'milestone.stroke', label: 'Milestone stroke color', category: 'Colors', type: 'color' },
    { key: 'todayLine.stroke', label: 'Today line color', category: 'Colors', type: 'color' },
    { key: 'workstreamLabel.fill', label: 'Workstream label color', category: 'Colors', type: 'color' },
    { key: 'weekLabel.fill', label: 'Week label color', category: 'Colors', type: 'color' },
    { key: 'milestoneLabel.fill', label: 'Milestone label color', category: 'Colors', type: 'color' },
    { key: 'bar.height', label: 'Bar height', category: 'Layout', type: 'number', min: 8, max: 40, step: 1 },
    { key: 'bar.opacity', label: 'Bar opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'bar.borderRadius', label: 'Bar corner radius', category: 'Layout', type: 'number', min: 0, max: 10, step: 1 },
    { key: 'row.spacing', label: 'Row spacing', category: 'Layout', type: 'number', min: 20, max: 60, step: 2 },
    { key: 'milestone.size', label: 'Milestone size', category: 'Layout', type: 'number', min: 3, max: 16, step: 1 },
    { key: 'milestone.strokeWidth', label: 'Milestone stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'todayLine.strokeWidth', label: 'Today line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'workstreamLabel.fontSize', label: 'Workstream label font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'weekLabel.fontSize', label: 'Week label font size', category: 'Layout', type: 'number', min: 7, max: 14, step: 1 },
    { key: 'milestoneLabel.fontSize', label: 'Milestone label font size', category: 'Layout', type: 'number', min: 7, max: 14, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 200, step: 4 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.8, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.1;
    const ease: [number, number, number, number] = [0.25, 0.1, 0.25, 1];
    const barVariants: Variants = {
      hidden: { scaleX: 0, transformOrigin: 'left' },
      visible: (i: number) => ({
        scaleX: 1,
        transformOrigin: 'left',
        transition: { delay: i * stagger, duration, ease },
      }),
    };
    const milestoneVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: 0.5 + i * 0.12,
          duration,
          ease,
        },
      }),
    };
    return { barVariants, milestoneVariants };
  },
};
