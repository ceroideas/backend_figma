import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createVolatilityConeChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.8;
  const _s = params?.stagger ?? 0.08;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const bandVariants: Variants = {
    hidden: { opacity: 0, scaleY: 0 },
    visible: (delay: number) => ({
      opacity: 1,
      scaleY: 1,
      transition: {
        delay,
        duration: _d,
        ease: _e,
      },
    }),
  };

  /** Lines draw in with a clip reveal */
  const lineVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (delay: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: {
        delay,
        duration: _d,
        ease: _e,
      },
    }),
  };

  /** Current volatility dots pop in */
  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + 1.0 + i * 0.08,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    bandVariants,
    lineVariants,
    dotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createVolatilityConeChartMotion();
export const bandVariants = __defaults.bandVariants;
export const lineVariants = __defaults.lineVariants;
export const dotVariants = __defaults.dotVariants;
