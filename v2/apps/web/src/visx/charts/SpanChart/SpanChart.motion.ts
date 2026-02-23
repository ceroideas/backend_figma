import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createSpanChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.08;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const spanVariants: Variants = {
    hidden: { scaleX: 0, opacity: 0, transformOrigin: 'center' },
    visible: (i: number) => ({
      scaleX: 1,
      opacity: 1,
      transformOrigin: 'center',
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const tickVariants: Variants = {
    hidden: { scaleY: 0, opacity: 0 },
    visible: (i: number) => ({
      scaleY: 1,
      opacity: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: _b + i * _s + 0.35, duration: _d, ease: _e },
    }),
  };

  return {
    spanVariants,
    tickVariants,
    dotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createSpanChartMotion();
export const spanVariants = __defaults.spanVariants;
export const tickVariants = __defaults.tickVariants;
export const dotVariants = __defaults.dotVariants;
