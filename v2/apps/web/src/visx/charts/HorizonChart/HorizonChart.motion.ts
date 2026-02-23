import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createHorizonChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 1.2;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const bandVariants: Variants = {
    hidden: { width: 0 },
    visible: (seriesIndex: number) => ({
      width: '100%',
      transition: {
        delay: _b + seriesIndex * _s,
        duration: _d,
        ease: _e,
      } as Transition,
    }),
  };

  return {
    bandVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createHorizonChartMotion();
export const bandVariants = __defaults.bandVariants;
