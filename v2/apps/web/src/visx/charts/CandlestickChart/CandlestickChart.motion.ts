import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createCandlestickChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.4;
  const _s = params?.stagger ?? 0.04;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const candlestickVariants: Variants = {
    hidden: { scaleY: 0, transformOrigin: 'center' },
    visible: (i: number) => ({
      scaleY: 1,
      transformOrigin: 'center',
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const wickVariants: Variants = {
    hidden: { scaleY: 0, transformOrigin: 'center' },
    visible: (i: number) => ({
      scaleY: 1,
      transformOrigin: 'center',
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const volumeVariants: Variants = {
    hidden: { scaleY: 0, transformOrigin: 'bottom' },
    visible: (i: number) => ({
      scaleY: 1,
      transformOrigin: 'bottom',
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  return {
    candlestickVariants,
    wickVariants,
    volumeVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createCandlestickChartMotion();
export const candlestickVariants = __defaults.candlestickVariants;
export const wickVariants = __defaults.wickVariants;
export const volumeVariants = __defaults.volumeVariants;
