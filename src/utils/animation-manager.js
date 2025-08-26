/**
 * Animation Manager Utility
 * Handles scroll-based animations and intersection observations
 */

class AnimationManager {
  constructor() {
    this.observer = null;
    this.observedElements = new Set();
    this.options = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };
    this.isInitialized = false;
  }

  /**
   * Initialize the animation manager
   */
  init() {
    if (this.isInitialized) {
      console.log('Animation manager already initialized');
      return;
    }

    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        this.handleIntersection.bind(this),
        this.options
      );
      
      // Observe existing elements
      this.observeExistingElements();
      
      this.isInitialized = true;
      console.log('✅ Animation manager initialized');
    } else {
      console.warn('IntersectionObserver not supported, animations disabled');
      this.fallbackToImmediateAnimation();
    }
  }

  /**
   * Observe existing elements with animation classes
   */
  observeExistingElements() {
    const elements = document.querySelectorAll('.animate-on-scroll');
    elements.forEach(element => this.observeElement(element));
  }

  /**
   * Observe a single element
   */
  observeElement(element) {
    if (!this.observer || this.observedElements.has(element)) {
      return;
    }

    this.observer.observe(element);
    this.observedElements.add(element);
  }

  /**
   * Stop observing an element
   */
  unobserveElement(element) {
    if (this.observer && this.observedElements.has(element)) {
      this.observer.unobserve(element);
      this.observedElements.delete(element);
    }
  }

  /**
   * Handle intersection events
   */
  handleIntersection(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        this.animateElement(entry.target);
      }
    });
  }

  /**
   * Animate an element and its children
   */
  animateElement(element) {
    // Add main animation class
    element.classList.add('animate-in');
    
    // Handle staggered children animations
    if (element.classList.contains('stagger-children')) {
      this.animateStaggeredChildren(element);
    }
    
    // Handle custom animation delays
    const delay = element.dataset.animationDelay;
    if (delay) {
      setTimeout(() => {
        element.classList.add('animate-in');
      }, parseInt(delay));
    }
    
    // Stop observing this element to improve performance
    this.unobserveElement(element);
  }

  /**
   * Animate children with staggered delays
   */
  animateStaggeredChildren(parent) {
    const children = parent.querySelectorAll('.animate-child, .stagger-item');
    
    children.forEach((child, index) => {
      setTimeout(() => {
        child.classList.add('animate-in');
      }, index * 100); // 100ms delay between each child
    });
  }

  /**
   * Refresh and re-observe elements
   */
  refresh() {
    if (!this.isInitialized) {
      this.init();
      return;
    }

    // Find new elements that need to be observed
    const newElements = document.querySelectorAll('.animate-on-scroll:not(.animate-in)');
    newElements.forEach(element => {
      if (!this.observedElements.has(element)) {
        this.observeElement(element);
      }
    });
  }

  /**
   * Fallback for browsers without IntersectionObserver
   */
  fallbackToImmediateAnimation() {
    const elements = document.querySelectorAll('.animate-on-scroll');
    elements.forEach(element => {
      element.classList.add('animate-in');
      
      if (element.classList.contains('stagger-children')) {
        this.animateStaggeredChildren(element);
      }
    });
  }

  /**
   * Add animation to an element dynamically
   */
  addAnimation(element, animationType = 'fadeInUp', delay = 0) {
    if (!element) return;

    element.classList.add('animate-on-scroll', animationType);
    
    if (delay > 0) {
      element.dataset.animationDelay = delay.toString();
    }
    
    // Observe the element if manager is initialized
    if (this.isInitialized) {
      this.observeElement(element);
    }
  }

  /**
   * Remove animation from an element
   */
  removeAnimation(element) {
    if (!element) return;

    element.classList.remove('animate-on-scroll', 'animate-in');
    this.unobserveElement(element);
  }

  /**
   * Create a scroll-triggered animation
   */
  createScrollAnimation(element, animationCallback, options = {}) {
    const config = {
      threshold: options.threshold || 0.1,
      rootMargin: options.rootMargin || '0px',
      once: options.once !== false // Default to true
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animationCallback(entry.target, entry);
          
          if (config.once) {
            observer.unobserve(entry.target);
          }
        }
      });
    }, config);

    observer.observe(element);
    
    return observer;
  }

  /**
   * Animate elements in sequence
   */
  animateSequence(elements, delay = 200) {
    elements.forEach((element, index) => {
      setTimeout(() => {
        if (element && typeof element.classList !== 'undefined') {
          element.classList.add('animate-in');
        }
      }, index * delay);
    });
  }

  /**
   * Create a timeline animation
   */
  createTimeline(animations) {
    let totalDelay = 0;
    
    animations.forEach(animation => {
      setTimeout(() => {
        if (animation.element && animation.action) {
          animation.action(animation.element);
        }
      }, totalDelay);
      
      totalDelay += animation.delay || 200;
    });
  }

  /**
   * Pause all animations
   */
  pauseAnimations() {
    document.body.style.setProperty('--animation-play-state', 'paused');
  }

  /**
   * Resume all animations
   */
  resumeAnimations() {
    document.body.style.setProperty('--animation-play-state', 'running');
  }

  /**
   * Check if user prefers reduced motion
   */
  prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /**
   * Destroy the animation manager
   */
  destroy() {
    if (this.observer) {
      this.observer.disconnect();
      this.observedElements.clear();
    }
    
    this.isInitialized = false;
    console.log('🧹 Animation manager destroyed');
  }

  /**
   * Get animation status
   */
  getStatus() {
    return {
      isInitialized: this.isInitialized,
      observedElementsCount: this.observedElements.size,
      supportsIntersectionObserver: 'IntersectionObserver' in window,
      prefersReducedMotion: this.prefersReducedMotion()
    };
  }
}

// Utility functions for common animations
const AnimationHelpers = {
  /**
   * Fade in animation
   */
  fadeIn(element, duration = 300) {
    element.style.opacity = '0';
    element.style.transition = `opacity ${duration}ms ease`;
    
    setTimeout(() => {
      element.style.opacity = '1';
    }, 10);
  },

  /**
   * Slide in from bottom
   */
  slideInFromBottom(element, duration = 400) {
    element.style.transform = 'translateY(30px)';
    element.style.opacity = '0';
    element.style.transition = `all ${duration}ms ease`;
    
    setTimeout(() => {
      element.style.transform = 'translateY(0)';
      element.style.opacity = '1';
    }, 10);
  },

  /**
   * Scale in animation
   */
  scaleIn(element, duration = 300) {
    element.style.transform = 'scale(0.8)';
    element.style.opacity = '0';
    element.style.transition = `all ${duration}ms cubic-bezier(0.175, 0.885, 0.32, 1.275)`;
    
    setTimeout(() => {
      element.style.transform = 'scale(1)';
      element.style.opacity = '1';
    }, 10);
  },

  /**
   * Bounce in animation
   */
  bounceIn(element, duration = 600) {
    element.style.transform = 'scale(0.3)';
    element.style.opacity = '0';
    element.style.transition = `all ${duration}ms cubic-bezier(0.68, -0.55, 0.265, 1.55)`;
    
    setTimeout(() => {
      element.style.transform = 'scale(1)';
      element.style.opacity = '1';
    }, 10);
  }
};

// Make classes available globally for GitHub Pages compatibility
if (typeof window !== 'undefined') {
  window.AnimationManager = AnimationManager;
  window.AnimationHelpers = AnimationHelpers;
}

// Export for module systems (if supported)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AnimationManager, AnimationHelpers };
}