/**
 * Header Component - Modern Web Component
 * Handles header display and language switching functionality
 */

class CVHeaderComponent extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.currentLanguage = 'en';
    this.translations = {};
  }

  static get observedAttributes() {
    return ['language'];
  }

  connectedCallback() {
    this.render();
    this.setupEventListeners();
    
    // Listen for i18n events
    document.addEventListener('languageChanged', (event) => {
      this.updateLanguage(event.detail.language, event.detail.translations);
    });
    
    // Dispatch component loaded event
    document.dispatchEvent(new CustomEvent('componentLoaded', {
      detail: { componentName: 'header', element: this }
    }));
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'language' && oldValue !== newValue) {
      this.currentLanguage = newValue;
      this.render();
    }
  }

  setupEventListeners() {
    const languageSwitcher = this.shadowRoot.querySelector('.language-switcher');
    if (languageSwitcher) {
      languageSwitcher.addEventListener('click', this.handleLanguageSwitch.bind(this));
    }
  }

  handleLanguageSwitch(event) {
    event.preventDefault();
    
    const link = event.target.closest('.language-switcher-link');
    if (!link) return;
    
    const newLanguage = link.dataset.lang;
    if (newLanguage && newLanguage !== this.currentLanguage) {
      // Dispatch language change event
      document.dispatchEvent(new CustomEvent('requestLanguageChange', {
        detail: { language: newLanguage }
      }));
      
      // Update via global app if available
      if (window.cvApp && window.cvApp.i18n) {
        window.cvApp.i18n.setLanguage(newLanguage);
      }
    }
  }

  updateLanguage(language, translations) {
    this.currentLanguage = language;
    this.translations = translations;
    this.updateContent();
  }

  updateContent() {
    const nameElement = this.shadowRoot.querySelector('[data-i18n="name"]');
    const titleElement = this.shadowRoot.querySelector('[data-i18n="title"]');
    const languageItems = this.shadowRoot.querySelectorAll('.language-switcher-item');
    
    if (nameElement && this.translations.name) {
      nameElement.textContent = this.translations.name;
    }
    
    if (titleElement && this.translations.title) {
      titleElement.textContent = this.translations.title;
    }
    
    // Update active language indicator
    languageItems.forEach(item => {
      const link = item.querySelector('.language-switcher-link');
      if (link) {
        const lang = link.dataset.lang;
        if (lang === this.currentLanguage) {
          item.classList.add('active');
        } else {
          item.classList.remove('active');
        }
      }
    });
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
        }
        
        .header-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: relative;
          width: 100%;
          min-height: 100px;
        }
        
        .header-content {
          flex: 1;
          text-align: center;
          z-index: 1;
        }
        
        .header-title {
          font-size: 2.5rem;
          font-weight: 700;
          color: var(--color-text-primary, #2d2d2d);
          margin: 0 0 0.5rem 0;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          transition: all 0.3s ease;
        }
        
        .header-subtitle {
          font-size: 1.25rem;
          font-weight: 300;
          color: var(--color-text-secondary, #666666);
          margin: 0;
          font-style: italic;
          transition: all 0.3s ease;
        }
        
        .header-divider {
          width: 60px;
          height: 2px;
          background: linear-gradient(to right, var(--color-primary, #1e6674), var(--color-secondary, #2d2d2d));
          margin: 1rem auto;
          border-radius: 1px;
        }
        
        .language-switcher {
          position: absolute;
          top: 0;
          right: 0;
          z-index: 2;
        }
        
        .language-switcher-list {
          display: flex;
          gap: 0.5rem;
          list-style: none;
          margin: 0;
          padding: 0;
        }
        
        .language-switcher-item {
          background: rgba(255, 255, 255, 0.9);
          border-radius: 6px;
          transition: all 0.3s ease;
          overflow: hidden;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }
        
        .language-switcher-item:hover {
          background: rgba(255, 255, 255, 1);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          transform: translateY(-2px);
        }
        
        .language-switcher-item.active {
          background: var(--color-primary, #1e6674);
          border-color: var(--color-primary, #1e6674);
        }
        
        .language-switcher-link {
          display: block;
          padding: 0.5rem 1rem;
          color: var(--color-text-primary, #2d2d2d);
          text-decoration: none;
          font-weight: 500;
          font-size: 0.875rem;
          transition: all 0.3s ease;
          min-width: 40px;
          text-align: center;
        }
        
        .language-switcher-item.active .language-switcher-link {
          color: white;
        }
        
        .language-switcher-link:hover {
          text-decoration: none;
        }
        
        /* Mobile responsive */
        @media (max-width: 768px) {
          .header-container {
            flex-direction: column;
            text-align: center;
            gap: 1rem;
          }
          
          .language-switcher {
            position: static;
            order: -1;
          }
          
          .header-title {
            font-size: 2rem;
            letter-spacing: 0.05em;
          }
          
          .header-subtitle {
            font-size: 1.1rem;
          }
        }
        
        @media (max-width: 480px) {
          .header-title {
            font-size: 1.75rem;
          }
          
          .header-subtitle {
            font-size: 1rem;
          }
          
          .language-switcher-link {
            padding: 0.4rem 0.8rem;
            font-size: 0.8rem;
          }
        }
        
        /* Animation classes */
        .fade-in {
          animation: fadeIn 0.6s ease forwards;
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        /* High contrast mode support */
        @media (prefers-contrast: high) {
          .header-title,
          .header-subtitle,
          .language-switcher-link {
            text-shadow: none;
          }
          
          .language-switcher-item {
            border: 2px solid;
          }
        }
        
        /* Reduced motion support */
        @media (prefers-reduced-motion: reduce) {
          .header-title,
          .header-subtitle,
          .language-switcher-item,
          .language-switcher-link {
            transition: none;
          }
          
          .fade-in {
            animation: none;
          }
        }
      </style>
      
      <div class="header-container">
        <div class="header-content fade-in">
          <h1 class="header-title" data-i18n="name">Igor Shingelevich</h1>
          <h2 class="header-subtitle" data-i18n="title">QA Automation Engineer</h2>
          <div class="header-divider"></div>
        </div>
        
        <nav class="language-switcher" role="navigation" aria-label="Language selection">
          <ul class="language-switcher-list">
            <li class="language-switcher-item ${this.currentLanguage === 'en' ? 'active' : ''}">
              <a href="#" class="language-switcher-link" data-lang="en" role="button" 
                 aria-label="Switch to English" tabindex="0">
                ENG
              </a>
            </li>
            <li class="language-switcher-item ${this.currentLanguage === 'ru' ? 'active' : ''}">
              <a href="#" class="language-switcher-link" data-lang="ru" role="button" 
                 aria-label="Переключить на русский" tabindex="0">
                RU
              </a>
            </li>
          </ul>
        </nav>
      </div>
    `;
  }

  disconnectedCallback() {
    // Clean up event listeners if needed
  }
}

// Register the custom element immediately
if (!customElements.get('cv-header')) {
  customElements.define('cv-header', CVHeaderComponent);
}

// Make available globally for GitHub Pages compatibility
if (typeof window !== 'undefined') {
  window.CVHeaderComponent = CVHeaderComponent;
}