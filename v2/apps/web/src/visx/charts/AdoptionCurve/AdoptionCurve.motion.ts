import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createAdoptionCurveMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.9;
  const _s = params?.stagger ?? 0.35;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const clipVariants: Variants = {
    hidden: { width: 0 },
    visible: (i: number) => ({
      width: '100%',
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  /* ── Master clip for the whole chart (used as overall L→R wipe) ───── */

  const masterClipTransition: Transition = {
    duration: _d,
    ease: _e,
  };

  /* ── Label + percentage fade-in (delayed until region is revealed) ── */

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + i * _s + 0.6,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  /* ── Boundary line variants ─────────────────────────────────────────── */

  const boundaryVariants: Variants = {
    hidden: { opacity: 0, pathLength: 0 },
    visible: (i: number) => ({
      opacity: 1,
      pathLength: 1,
      transition: {
        delay: _b + i * _s + 0.3,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  return {
    clipVariants,
    masterClipTransition,
    labelVariants,
    boundaryVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createAdoptionCurveMotion();
export const clipVariants = __defaults.clipVariants;
export const masterClipTransition = __defaults.masterClipTransition;
export const labelVariants = __defaults.labelVariants;
export const boundaryVariants = __defaults.boundaryVariants;
