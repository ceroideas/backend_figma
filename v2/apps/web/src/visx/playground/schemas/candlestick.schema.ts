import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const candlestickSchema: ChartSchema = {
  chartType: 'candlestick',
  styleControls: [
    { key: 'candle.bullish', label: 'Bullish color', category: 'Colors', type: 'color' },
    { key: 'candle.bearish', label: 'Bearish color', category: 'Colors', type: 'color' },
    { key: 'candle.wickWidth', label: 'Wick width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'candle.borderRadius', label: 'Corner radius', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'candle.opacity', label: 'Candle opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'volume.opacity', label: 'Volume opacity', category: 'Layout', type: 'number', min: 0.05, max: 1, step: 0.05 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.2, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.12, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.04;
    const ease: [number, number, number, number] = [0.25, 0.1, 0.25, 1];
    const candlestickVariants: Variants = {
      hidden: { scaleY: 0, transformOrigin: 'center' },
      visible: (i: number) => ({
        scaleY: 1,
        transformOrigin: 'center',
        transition: { delay: i * stagger, duration, ease },
      }),
    };
    const wickVariants: Variants = {
      hidden: { scaleY: 0, transformOrigin: 'center' },
      visible: (i: number) => ({
        scaleY: 1,
        transformOrigin: 'center',
        transition: { delay: i * stagger, duration, ease },
      }),
    };
    const volumeVariants: Variants = {
      hidden: { scaleY: 0, transformOrigin: 'bottom' },
      visible: (i: number) => ({
        scaleY: 1,
        transformOrigin: 'bottom',
        transition: { delay: i * stagger, duration: duration * 0.75, ease },
      }),
    };
    return { candlestickVariants, wickVariants, volumeVariants };
  },
};
