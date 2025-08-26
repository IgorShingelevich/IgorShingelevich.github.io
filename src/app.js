/**
 * Modern CV Website - Main Application
 * Component-based architecture with modern JavaScript patterns
 */

// Import utilities and components
// I18nManager is globally available
// ModernPDFGenerator and AnimationManager will be imported dynamically

/**
 * Main Application Class
 * Handles initialization, state management, and component orchestration
 */
class CVApp {
  constructor() {
    this.state = {
      isInitialized: false,
      currentLanguage: 'en',
      isLoading: false,
      components: new Map(),
      animations: null
    };
    
    // Initialize managers
    this.i18n = new I18nManager();
    this.pdfGenerator = null;
    this.animationManager = null;
    
    // Bind methods
    this.handleLanguageChange = this.handleLanguageChange.bind(this);
    this.handlePDFGeneration = this.handlePDFGeneration.bind(this);
    this.handleComponentsLoaded = this.handleComponentsLoaded.bind(this);
  }

  /**
   * Initialize the application
   */
  async init() {
    try {
      console.log('🚀 Initializing Modern CV Application...');
      
      // Show loading state
      this.setLoadingState(true);
      
      // Initialize i18n system
      const initialLanguage = await this.i18n.init();
      this.state.currentLanguage = initialLanguage;
      
      // Initialize PDF generator with i18n support
      // Check if ModernPDFGenerator is available globally
      if (typeof ModernPDFGenerator !== 'undefined') {
        this.pdfGenerator = new ModernPDFGenerator(this.i18n);
      } else {
        console.warn('ModernPDFGenerator not available, PDF functionality may be limited');
      }
      
      // Initialize animation manager
      // Check if AnimationManager is available globally
      if (typeof AnimationManager !== 'undefined') {
        this.animationManager = new AnimationManager();
      } else {
        console.warn('AnimationManager not available, using fallback');
        // Create a simple fallback animation manager
        this.animationManager = {
          init: () => console.log('Fallback animation manager initialized'),
          refresh: () => {},
          destroy: () => {}
        };
      }
      
      // Set up event listeners
      this.setupEventListeners();
      
      // Load and initialize components
      await this.loadComponents();
      
      // Initialize animations
      this.animationManager.init();
      
      // Hide loading state
      this.setLoadingState(false);
      
      this.state.isInitialized = true;
      
      console.log('✅ Application initialized successfully');
      
      // Dispatch app ready event
      document.dispatchEvent(new CustomEvent('appReady', {
        detail: { app: this, state: this.state }
      }));
      
    } catch (error) {
      console.error('❌ Failed to initialize application:', error);
      this.handleInitializationError(error);
    }
  }

  /**
   * Set up global event listeners
   */
  setupEventListeners() {
    // Language change events
    this.i18n.subscribe(this.handleLanguageChange);
    
    // Component events
    document.addEventListener('componentLoaded', this.handleComponentsLoaded);
    
    // PDF generation events
    document.addEventListener('generatePDF', this.handlePDFGeneration);
    
    // Handle page visibility changes
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.animationManager) {
        this.animationManager.refresh();
      }
    });
    
    // Handle resize events with debouncing
    let resizeTimeout;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        this.handleResize();
      }, 150);
    });
    
    // Handle errors globally
    window.addEventListener('error', (event) => {
      console.error('Global error:', event.error);
    });
    
    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection:', event.reason);
    });
  }

  /**
   * Load and initialize all components
   */
  async loadComponents() {
    const componentConfigs = [
      { name: 'header', selector: 'cv-header' },
      { name: 'profile', selector: 'cv-profile' },
      { name: 'experience', selector: 'cv-experience' },
      { name: 'education', selector: 'cv-education' },
      { name: 'skills', selector: 'cv-skills' },
      { name: 'footer', selector: 'cv-footer' }
    ];

    try {
      // Load components in parallel for better performance
      const componentPromises = componentConfigs.map(async (config) => {
        try {
          // Components should be already loaded globally
          // Check if component is already registered
          if (customElements.get(config.selector)) {
            console.log(`✅ Component already registered: ${config.name}`);
          } else {
            console.log(`⚠️ Component ${config.name} not found, creating fallback`);
            this.createFallbackComponent(config);
          }
          
          this.state.components.set(config.name, {
            module: null, // Components are loaded globally
            selector: config.selector,
            loaded: true
          });
          
          console.log(`✅ Loaded component: ${config.name}`);
          
        } catch (error) {
          console.error(`❌ Failed to load component ${config.name}:`, error);
          
          // Create fallback component
          this.createFallbackComponent(config);
        }
      });

      await Promise.all(componentPromises);
      
      console.log('✅ All components loaded');
      
    } catch (error) {
      console.error('❌ Error loading components:', error);
      throw error;
    }
  }

  /**
   * Create a fallback component when dynamic loading fails
   */
  createFallbackComponent(config) {
    const element = document.querySelector(config.selector);
    if (element) {
      element.innerHTML = `
        <div class="error-fallback">
          <p>Component "${config.name}" failed to load</p>
          <button onclick="location.reload()">Reload Page</button>
        </div>
      `;
    }
    
    this.state.components.set(config.name, {
      module: null,
      selector: config.selector,
      loaded: false,
      error: true
    });
  }

  /**
   * Handle language change events
   */
  handleLanguageChange(language, translations) {
    this.state.currentLanguage = language;
    
    // Update components with new language
    this.state.components.forEach((component, name) => {
      if (component.module && typeof component.module.updateLanguage === 'function') {
        component.module.updateLanguage(language, translations);
      }
    });
    
    // Update PDF generator language
    if (this.pdfGenerator) {
      this.pdfGenerator.updateLanguage(language);
    }
    
    // Refresh animations after content changes
    if (this.animationManager) {
      setTimeout(() => {
        this.animationManager.refresh();
      }, 100);
    }
    
    console.log(`🌐 Language changed to: ${language}`);
  }

  /**
   * Handle component loaded events
   */
  handleComponentsLoaded(event) {
    const { componentName, element } = event.detail;
    
    // Add animation classes to new content
    if (this.animationManager) {
      this.animationManager.observeElement(element);
    }
    
    console.log(`📦 Component "${componentName}" rendered`);
  }

  /**
   * Handle PDF generation requests
   */
  async handlePDFGeneration(event) {
    if (!this.pdfGenerator) {
      console.error('PDF generator not initialized');
      return;
    }
    
    const { type = 'full' } = event.detail || {};
    
    try {
      if (type === 'test') {
        await this.pdfGenerator.generateTestPDF();
      } else {
        await this.pdfGenerator.generateFullPDF();
      }
    } catch (error) {
      console.error('PDF generation failed:', error);
      this.showNotification('PDF generation failed', 'error');
    }
  }

  /**
   * Handle window resize events
   */
  handleResize() {
    // Refresh animations on resize
    if (this.animationManager) {
      this.animationManager.refresh();
    }
    
    // Update components that need resize handling
    this.state.components.forEach((component, name) => {
      if (component.module && typeof component.module.handleResize === 'function') {
        component.module.handleResize();
      }
    });
  }

  /**
   * Handle initialization errors
   */
  handleInitializationError(error) {
    this.setLoadingState(false);
    
    // Show error message to user
    const errorContainer = document.createElement('div');
    errorContainer.className = 'app-error';
    errorContainer.innerHTML = `
      <div class="app-error-content">
        <h2>Application Failed to Load</h2>
        <p>There was an error initializing the CV application.</p>
        <p>Error: ${error.message}</p>
        <button onclick="location.reload()" class="retry-button">
          Retry
        </button>
      </div>
    `;
    
    document.body.appendChild(errorContainer);
  }

  /**
   * Set loading state
   */
  setLoadingState(isLoading) {
    this.state.isLoading = isLoading;
    
    const loader = document.getElementById('app-loader');
    if (loader) {
      if (isLoading) {
        loader.classList.add('visible');
      } else {
        loader.classList.remove('visible');
        // Hide after animation completes
        setTimeout(() => {
          loader.style.display = 'none';
        }, 300);
      }
    }
  }

  /**
   * Show notification to user
   */
  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
      notification.remove();
    }, 3000);
  }

  /**
   * Get current application state
   */
  getState() {
    return { ...this.state };
  }

  /**
   * Get component by name
   */
  getComponent(name) {
    return this.state.components.get(name);
  }

  /**
   * Update application state
   */
  setState(newState) {
    this.state = { ...this.state, ...newState };
  }

  /**
   * Destroy application and clean up
   */
  destroy() {
    // Clean up event listeners
    if (this.animationManager) {
      this.animationManager.destroy();
    }
    
    // Clean up components
    this.state.components.forEach((component, name) => {
      if (component.module && typeof component.module.destroy === 'function') {
        component.module.destroy();
      }
    });
    
    this.state.components.clear();
    
    console.log('🧹 Application destroyed and cleaned up');
  }
}

/**
 * Animation Manager Class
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
  }

  init() {
    if ('IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        this.handleIntersection.bind(this),
        this.options
      );
      
      // Observe existing elements
      this.observeExistingElements();
    }
  }

  observeExistingElements() {
    const elements = document.querySelectorAll('.animate-on-scroll');
    elements.forEach(element => this.observeElement(element));
  }

  observeElement(element) {
    if (this.observer && !this.observedElements.has(element)) {
      this.observer.observe(element);
      this.observedElements.add(element);
    }
  }

  handleIntersection(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-in');
        
        // Handle staggered children
        if (entry.target.classList.contains('stagger-children')) {
          setTimeout(() => {
            entry.target.classList.add('animate-in');
          }, 100);
        }
      }
    });
  }

  refresh() {
    // Re-observe elements that might have been added dynamically
    this.observeExistingElements();
  }

  destroy() {
    if (this.observer) {
      this.observer.disconnect();
      this.observedElements.clear();
    }
  }
}

/**
 * Initialize application when DOM is ready
 */
function initializeApp() {
  // Create global app instance
  window.cvApp = new CVApp();
  
  // Initialize the application
  window.cvApp.init().catch(error => {
    console.error('Failed to initialize CV application:', error);
  });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}

// Make CVApp available globally for GitHub Pages compatibility
window.CVApp = CVApp;

// Initialize application when DOM is ready (fallback for direct script loading)
if (typeof window !== 'undefined' && document.readyState !== 'loading') {
  // If document is already loaded and no app is initialized
  if (!window.cvApp) {
    console.log('Auto-initializing CV application...');
    window.cvApp = new CVApp();
    window.cvApp.init().catch(error => {
      console.error('Failed to auto-initialize CV application:', error);
    });
  }
}