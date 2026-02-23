import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createRevenueBridgeChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.09;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const barVariants: Variants = {
    hidden: (baseline: 'top' | 'bottom') => ({
      scaleY: 0,
      transformOrigin: baseline === 'top' ? 'top' : 'bottom',
    }),
    visible: ([i, baseline]: [number, 'top' | 'bottom']) => ({
      scaleY: 1,
      transformOrigin: baseline === 'top' ? 'top' : 'bottom',
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const connectorVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: { delay: _b + i * _s + 0.3, duration: _d, ease: 'easeOut' },
    }),
  };

  return {
    barVariants,
    connectorVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createRevenueBridgeChartMotion();
export const barVariants = __defaults.barVariants;
export const connectorVariants = __defaults.connectorVariants;
