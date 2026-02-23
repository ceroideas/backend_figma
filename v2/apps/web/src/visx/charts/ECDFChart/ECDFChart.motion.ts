import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createECDFChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.2;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const clipRevealVariants: Variants = {
    hidden: { clipPath: 'inset(0 100% 0 0)' },
    visible: {
      clipPath: 'inset(0 0% 0 0)',
      transition: {
        duration: _d,
        ease: _e,
      },
    },
  };

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: (i / 30) * 1.2 + 0.1,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    clipRevealVariants,
    dotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createECDFChartMotion();
export const clipRevealVariants = __defaults.clipRevealVariants;
export const dotVariants = __defaults.dotVariants;
