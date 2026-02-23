import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const streamSchema: ChartSchema = {
  chartType: 'stream',
  styleControls: [
    { key: 'genreColors.Pop', label: 'Pop color', category: 'Colors', type: 'color' },
    { key: 'genreColors.Rock', label: 'Rock color', category: 'Colors', type: 'color' },
    { key: 'genreColors.Hip-Hop', label: 'Hip-Hop color', category: 'Colors', type: 'color' },
    { key: 'genreColors.Electronic', label: 'Electronic color', category: 'Colors', type: 'color' },
    { key: 'genreColors.Jazz', label: 'Jazz color', category: 'Colors', type: 'color' },
    { key: 'strokeColor', label: 'Stroke color', category: 'Colors', type: 'color' },
    { key: 'layerOpacity', label: 'Layer opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'layerHoverOpacity', label: 'Hover opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'strokeWidth', label: 'Stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 4, step: 0.1 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.8;

    const clipVariants: Variants = {
      hidden: { width: 0 },
      visible: { width: '100%' },
    };

    const fadeVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: {
          duration: duration * 0.33,
          ease: 'easeOut',
        },
      },
    };

    return { clipVariants, fadeVariants };
  },
};
