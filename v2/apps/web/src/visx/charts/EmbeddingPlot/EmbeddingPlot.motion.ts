import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createEmbeddingPlotMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.4;
  const _s = params?.stagger ?? 0.015;
  const _e: any = params?.ease ?? [0.34, 1.56, 0.64, 1];
  const _b = params?.delay ?? 0;

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + _s * i + Math.sin(i * 1.3) * 0.01,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return { dotVariants };
}

const __defaults = createEmbeddingPlotMotion();
export const dotVariants = __defaults.dotVariants;
