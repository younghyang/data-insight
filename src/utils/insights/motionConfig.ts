/**
 * Motion Configuration for AI Decision System
 * 
 * Principles:
 * - Motion must reduce thinking, not add attention
 * - Fast, purposeful transitions only
 * - Avoid bounce, overshoot, or playful effects
 * - Prefer opacity + position over scale-heavy motion
 * - Always prioritize perceived speed
 */

// Easing curves
export const EASING = {
  // Apple-level restraint: cubic-bezier(0.2, 0.8, 0.2, 1)
  easeOut: [0.2, 0.8, 0.2, 1] as [number, number, number, number],
  
  // For very fast micro-interactions
  snap: [0.4, 0.8, 0.2, 1] as [number, number, number, number],
} as const;

// Duration system (in milliseconds)
export const DURATION = {
  // Micro interactions (hover states)
  micro: 120,      // 100-140ms
  
  // Standard entries and transitions
  standard: 180,   // 160-200ms
  
  // Primary/emphasized elements
  emphasis: 200,   // 180-220ms
  
  // Very quick updates (metric changes)
  instant: 100,
  
  // Slightly longer for complex expansions
  expansion: 180,
} as const;

// Stagger delays for sequential animations
export const STAGGER = {
  // Between executive narrative and primary insight
  narrativeToPrimary: 0.04,  // 40ms
  
  // Between secondary insight cards
  secondaryCards: 0.02,      // 20ms
  
  // Between action items
  actionItems: 0.015,        // 15ms
  
  // Content reveal after container
  contentReveal: 0.04,       // 40ms
} as const;

// Animation variants for Motion components

/**
 * Initial load animation - Entire section appears
 */
export const sectionVariants = {
  hidden: { 
    opacity: 0, 
    y: 8 
  },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: DURATION.standard / 1000,
      ease: EASING.easeOut,
    }
  }
};

/**
 * Executive narrative entry
 */
export const narrativeVariants = {
  hidden: { 
    opacity: 0, 
    y: 8 
  },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: DURATION.standard / 1000,
      ease: EASING.easeOut,
    }
  }
};

/**
 * Primary insight entry - Slightly stronger emphasis
 */
export const primaryInsightVariants = {
  hidden: { 
    opacity: 0, 
    y: 6 
  },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: DURATION.emphasis / 1000,
      ease: EASING.easeOut,
      delay: STAGGER.narrativeToPrimary,
    }
  }
};

/**
 * Secondary insight entry - Quieter than primary
 */
export const secondaryInsightVariants = {
  hidden: { 
    opacity: 0, 
    y: 6 
  },
  visible: (custom: number = 0) => ({ 
    opacity: 1, 
    y: 0,
    transition: {
      duration: 0.16, // 160ms
      ease: EASING.easeOut,
      delay: STAGGER.secondaryCards * custom,
    }
  })
};

/**
 * Action buttons reveal on hover
 */
export const actionButtonVariants = {
  hidden: { 
    opacity: 0, 
    y: 4 
  },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: 0.14, // 140ms
      ease: EASING.easeOut,
    }
  }
};

/**
 * "See why" expansion
 */
export const expansionVariants = {
  collapsed: { 
    height: 0,
    opacity: 0,
  },
  expanded: { 
    height: 'auto',
    opacity: 1,
    transition: {
      height: {
        duration: DURATION.expansion / 1000,
        ease: EASING.easeOut,
      },
      opacity: {
        duration: DURATION.expansion / 1000,
        ease: EASING.easeOut,
        delay: STAGGER.contentReveal,
      }
    }
  }
};

/**
 * Content inside expansion (fades in after container)
 */
export const expansionContentVariants = {
  collapsed: { 
    opacity: 0,
    y: 6,
  },
  expanded: { 
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.12,
      ease: EASING.easeOut,
      delay: STAGGER.contentReveal,
    }
  }
};

/**
 * Metric value change (crossfade)
 */
export const metricChangeVariants = {
  exit: { 
    opacity: 0,
    y: -2,
    transition: {
      duration: DURATION.instant / 1000,
      ease: EASING.easeOut,
    }
  },
  enter: { 
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATION.instant / 1000,
      ease: EASING.easeOut,
    }
  }
};

/**
 * Loading skeleton to content transition
 */
export const loadingTransitionVariants = {
  loading: { 
    opacity: 1 
  },
  loaded: { 
    opacity: 0,
    transition: {
      duration: 0.2, // 200ms
      ease: EASING.easeOut,
    }
  }
};

/**
 * Empty/error state entry
 */
export const stateMessageVariants = {
  hidden: { 
    opacity: 0 
  },
  visible: { 
    opacity: 1,
    transition: {
      duration: 0.2,
      ease: EASING.easeOut,
    }
  }
};

/**
 * CSS class-based transitions for simple hover effects
 * Use these in className for non-Motion components
 */
export const TRANSITION_CLASSES = {
  // Card hover
  cardHover: 'transition-all duration-[120ms] ease-out',
  
  // Action button visibility
  actionReveal: 'transition-opacity duration-[140ms] ease-out',
  
  // Metric updates
  metricChange: 'transition-opacity duration-[120ms] ease-out',
  
  // Background/color shifts
  colorShift: 'transition-colors duration-[120ms] ease-out',
  
  // Primary action emphasis
  primaryAction: 'transition-all duration-[120ms] ease-out',
} as const;

/**
 * Hover animations (for whileHover prop)
 */
export const HOVER_ANIMATIONS = {
  // Card hover - minimal, precise
  card: {
    // No scale or strong effects - just shadow
    transition: {
      duration: DURATION.micro / 1000,
      ease: EASING.easeOut,
    }
  },
  
  // Button hover
  button: {
    scale: 1.02,
    transition: {
      duration: 0.1,
      ease: EASING.snap,
    }
  },
  
  // Primary action hover
  primaryAction: {
    // Subtle left accent
    borderColor: '#4F46E5', // indigo-600
    transition: {
      duration: DURATION.micro / 1000,
      ease: EASING.easeOut,
    }
  }
} as const;
