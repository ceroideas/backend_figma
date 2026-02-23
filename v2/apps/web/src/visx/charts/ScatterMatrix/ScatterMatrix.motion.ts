import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createScatterMatrixMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.35;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const dotVariants: Variants = {
    hidden: { opacity: 0, scale: 0 },
    visible: (encoded: number) => {
      const cellIndex = Math.floor(encoded / 1000);
      const dotIndex = encoded % 1000;
      return {
        opacity: 1,
        scale: 1,
        transition: {
          delay: _b + cellIndex * _s + dotIndex * 0.01,
          duration: _d,
          ease: _e,
        },
      };
    },
  };

  return {
    dotVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createScatterMatrixMotion();
export const dotVariants = __defaults.dotVariants;
