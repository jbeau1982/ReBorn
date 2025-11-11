// Motion presets for Framer Motion
// Centralize durations, easings, and default variants for consistent feel

export const durations = {
  xs: 0.15,
  sm: 0.25,
  md: 0.35,
  lg: 0.6,
  xl: 0.9,
};

export const easings = {
  standard: [0.2, 0.8, 0.2, 1],
  entrance: [0.16, 1, 0.3, 1],
  exit: [0.7, 0, 0.84, 0],
  springy: [0.22, 1, 0.36, 1],
};

export const fadeIn = {
  hidden: { opacity: 0, y: 8, filter: 'blur(4px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: durations.md, ease: easings.entrance },
  },
};

export const scaleIn = {
  hidden: { opacity: 0, scale: 0.98 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { duration: durations.sm, ease: easings.standard },
  },
};

export const hoverLift = {
  rest: { y: 0, scale: 1, filter: 'brightness(1)' },
  hover: {
    y: -2,
    scale: 1.01,
    filter: 'brightness(1.05)',
    transition: { duration: durations.xs, ease: easings.standard },
  },
  tap: {
    scale: 0.99,
    transition: { duration: durations.xs, ease: easings.exit },
  },
};

export const rippleTransition = {
  duration: durations.md,
  ease: easings.entrance,
};
