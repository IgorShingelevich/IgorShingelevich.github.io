/**
 * Footer Component - Modern Web Component
 * Displays company logo centered in the footer
 */

class CVFooterComponent extends HTMLElement {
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
      detail: { componentName: 'footer', element: this }
    }));
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'language' && oldValue !== newValue) {
      this.currentLanguage = newValue;
      this.updateContent();
    }
  }

  setupEventListeners() {
    // No event listeners needed for logo-only footer
  }

  updateLanguage(language, translations) {
    this.currentLanguage = language;
    this.translations = translations;
    this.updateContent();
  }

  updateContent() {
    // No content to update for logo-only footer
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
        }
        
        .footer-container {
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 2rem 1rem;
          background: linear-gradient(to bottom right, #B0BEC5, #CFD8DC, #ECEFF1);
        }
        
        .company-logo-section {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        
        .company-logo {
          height: 50px;
          width: auto;
          object-fit: contain;
        }
        
        .company-name {
          font-size: 1.5rem;
          color: #1e3a5f;
          font-family: 'Montserrat', sans-serif;
          display: flex;
          align-items: baseline;
          gap: 0;
        }
        
        .company-name strong {
          font-weight: 700;
        }
        
        /* Mobile responsive */
        @media (max-width: 768px) {
          .footer-container {
            padding: 1.5rem 1rem;
          }
          
          .company-logo {
            height: 40px;
          }
          
          .company-name {
            font-size: 1.2rem;
          }
        }
        
        @media (max-width: 480px) {
          .company-logo {
            height: 35px;
          }
          
          .company-name {
            font-size: 1rem;
          }
        }
      </style>
      
      <div class="footer-container">
        <div class="company-logo-section">
          <img src="resources/img/performancelab-logo.png" alt="ПерформансЛаб" class="company-logo">
          <span class="company-name"><strong>Перформанс</strong>Лаб</span>
        </div>
      </div>
    `;
  }

  disconnectedCallback() {
    // Clean up event listeners if needed
  }
}

// Register the custom element immediately
if (!customElements.get('cv-footer')) {
  customElements.define('cv-footer', CVFooterComponent);
}

// Make available globally for GitHub Pages compatibility
if (typeof window !== 'undefined') {
  window.CVFooterComponent = CVFooterComponent;
}