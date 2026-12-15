/**
 * Design System: Liquid Glass Futurism
 * Performance Utilities - Optimize 3D rendering and animations
 * - Device capability detection
 * - Animation frame throttling
 * - Memory management
 */

export const performanceConfig = {
  prefersReducedMotion: () => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  },

  isLowBattery: async () => {
    if (typeof navigator !== "undefined" && "getBattery" in navigator) {
      try {
        const battery = await (
          navigator as Navigator & { getBattery: () => Promise<{ level: number }> }
        ).getBattery();
        return battery.level < 0.2;
      } catch {
        return false;
      }
    }
    return false;
  },

  getAnimationDuration: (baseDuration: number) => {
    if (performanceConfig.prefersReducedMotion()) {
      return 0;
    }
    return baseDuration;
  },

  throttle: <T extends (...args: unknown[]) => void>(func: T, limit: number) => {
    let inThrottle = false;
    return function (this: unknown, ...args: Parameters<T>) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => {
          inThrottle = false;
        }, limit);
      }
    };
  },

  debounce: <T extends (...args: unknown[]) => void>(func: T, delay: number) => {
    let timeoutId: ReturnType<typeof setTimeout>;
    return function (this: unknown, ...args: Parameters<T>) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
  },
};
