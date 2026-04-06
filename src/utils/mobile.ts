/**
 * Mobile Utilities for DataInsight
 * Ensures optimal mobile experience across all devices
 */

// Detect if user is on mobile device
export const isMobile = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < 768;
};

// Detect if user is on tablet
export const isTablet = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth >= 768 && window.innerWidth < 1024;
};

// Get safe touch target size (minimum 44x44px for accessibility)
export const TOUCH_TARGET_SIZE = {
  sm: 44, // Minimum for accessibility
  md: 48, // Comfortable for most users
  lg: 56, // Large, easy to tap
};

// Prevent double-tap zoom on iOS
export const preventDoubleTapZoom = (event: TouchEvent) => {
  if (event.touches.length > 1) {
    event.preventDefault();
  }
};

// Add viewport-safe padding for notched devices
export const getViewportPadding = () => {
  return {
    top: 'env(safe-area-inset-top, 0px)',
    bottom: 'env(safe-area-inset-bottom, 0px)',
    left: 'env(safe-area-inset-left, 0px)',
    right: 'env(safe-area-inset-right, 0px)',
  };
};

// Responsive breakpoints matching Tailwind
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

// Check if current viewport is at or above a breakpoint
export const isBreakpoint = (breakpoint: keyof typeof BREAKPOINTS): boolean => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth >= BREAKPOINTS[breakpoint];
};

// Get responsive text size classes
export const getResponsiveTextClass = (base: string = 'base') => {
  const sizes = {
    xs: 'text-xs sm:text-sm',
    sm: 'text-sm sm:text-base',
    base: 'text-base sm:text-lg',
    lg: 'text-lg sm:text-xl',
    xl: 'text-xl sm:text-2xl',
    '2xl': 'text-2xl sm:text-3xl md:text-4xl',
    '3xl': 'text-3xl sm:text-4xl md:text-5xl',
  };
  return sizes[base as keyof typeof sizes] || sizes.base;
};

// Haptic feedback for mobile (if supported)
export const triggerHapticFeedback = (style: 'light' | 'medium' | 'heavy' = 'medium') => {
  if (typeof window === 'undefined') return;
  
  // iOS haptic feedback
  if ('vibrate' in navigator) {
    const patterns = {
      light: [10],
      medium: [20],
      heavy: [30],
    };
    navigator.vibrate(patterns[style]);
  }
};

// Smooth scroll with mobile optimization
export const smoothScrollTo = (elementId: string) => {
  const element = document.getElementById(elementId);
  if (!element) return;

  element.scrollIntoView({
    behavior: 'smooth',
    block: 'start',
    inline: 'nearest',
  });
};

// Detect if keyboard is open on mobile
export const isKeyboardOpen = (): boolean => {
  if (typeof window === 'undefined') return false;
  
  // Check if viewport height is significantly smaller than window height
  const viewportHeight = window.visualViewport?.height || window.innerHeight;
  const windowHeight = window.innerHeight;
  
  return viewportHeight < windowHeight * 0.75;
};

// Lock body scroll (useful for modals on mobile)
export const lockBodyScroll = () => {
  document.body.style.overflow = 'hidden';
  document.body.style.position = 'fixed';
  document.body.style.width = '100%';
};

// Unlock body scroll
export const unlockBodyScroll = () => {
  document.body.style.overflow = '';
  document.body.style.position = '';
  document.body.style.width = '';
};

// Share API for mobile sharing
export const shareContent = async (data: {
  title?: string;
  text?: string;
  url?: string;
}) => {
  if (typeof navigator === 'undefined' || !navigator.share) {
    // Fallback: copy to clipboard
    if (data.url) {
      await navigator.clipboard.writeText(data.url);
      return { success: true, method: 'clipboard' };
    }
    return { success: false, error: 'Share not supported' };
  }

  try {
    await navigator.share(data);
    return { success: true, method: 'native' };
  } catch (error) {
    return { success: false, error };
  }
};

// Format numbers for mobile (shorter format)
export const formatNumberMobile = (value: number): string => {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`;
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  return value.toFixed(0);
};

// Responsive padding classes
export const getResponsivePadding = (size: 'sm' | 'md' | 'lg' = 'md') => {
  const paddings = {
    sm: 'p-2 sm:p-3 md:p-4',
    md: 'p-4 sm:p-6 md:p-8',
    lg: 'p-6 sm:p-8 md:p-12',
  };
  return paddings[size];
};

// Check if device supports hover
export const supportsHover = (): boolean => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(hover: hover)').matches;
};
