import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createVennDiagramMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.2;
  const _e: any = params?.ease ?? [0.34, 1.56, 0.64, 1];
  const _b = params?.delay ?? 0;

  const circleVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  /** Labels fade in after circles */
  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + 0.6 + i * 0.05,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  return {
    circleVariants,
    labelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createVennDiagramMotion();
export const circleVariants = __defaults.circleVariants;
export const labelVariants = __defaults.labelVariants;
