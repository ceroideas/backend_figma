import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createStripPlotMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.3;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.34, 1.56, 0.64, 1];
  const _b = params?.delay ?? 0;

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (ctx: { catIndex: number; dotIndex: number }) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: ctx.catIndex * 0.2 + ctx.dotIndex * 0.02,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    dotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createStripPlotMotion();
export const dotVariants = __defaults.dotVariants;
