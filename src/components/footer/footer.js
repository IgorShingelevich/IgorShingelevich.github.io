/**
 * Footer Component - Modern Web Component
 * Displays contact information, social links, and PDF generation functionality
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
    const testPdfButton = this.shadowRoot.querySelector('.test-pdf-btn');
    const fullPdfButton = this.shadowRoot.querySelector('.full-pdf-btn');
    
    if (testPdfButton) {
      testPdfButton.addEventListener('click', this.handleTestPDF.bind(this));
    }
    
    if (fullPdfButton) {
      fullPdfButton.addEventListener('click', this.handleFullPDF.bind(this));
    }
  }

  handleTestPDF(event) {
    event.preventDefault();
    document.dispatchEvent(new CustomEvent('generatePDF', {
      detail: { type: 'test' }
    }));
  }

  handleFullPDF(event) {
    event.preventDefault();
    document.dispatchEvent(new CustomEvent('generatePDF', {
      detail: { type: 'full' }
    }));
  }

  updateLanguage(language, translations) {
    this.currentLanguage = language;
    this.translations = translations;
    this.updateContent();
  }

  updateContent() {
    if (!this.translations?.footer) return;
    
    const elements = {
      downloads: this.shadowRoot.querySelector('[data-i18n="footer.downloads"]'),
      testPdf: this.shadowRoot.querySelector('[data-i18n="footer.testPdf"]'),
      fullPdf: this.shadowRoot.querySelector('[data-i18n="footer.fullPdf"]'),
      socialLinks: this.shadowRoot.querySelector('[data-i18n="footer.socialLinks"]'),
      contactDetails: this.shadowRoot.querySelector('[data-i18n="footer.contactDetails"]'),
      city: this.shadowRoot.querySelector('[data-i18n="footer.city"]'),
      phone: this.shadowRoot.querySelector('[data-i18n="footer.phone"]'),
      email: this.shadowRoot.querySelector('[data-i18n="footer.email"]')
    };
    
    Object.entries(elements).forEach(([key, element]) => {
      if (element && this.translations.footer[key]) {
        element.textContent = this.translations.footer[key];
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
        
        .footer-container {
          position: relative;
          overflow: hidden;
        }
        
        .footer-container::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="50" cy="50" r="1" fill="rgba(255,255,255,0.1)"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>') repeat;
          opacity: 0.2;
          pointer-events: none;
        }
        
        .footer-content {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 2rem;
          text-align: center;
          position: relative;
          z-index: 1;
        }
        
        .footer-section {
          background: rgba(255, 255, 255, 0.9);
          padding: 1.5rem;
          border-radius: 16px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
        }
        
        .footer-section:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
        }
        
        .footer-section-title {
          font-size: 1.2rem;
          font-weight: 600;
          color: var(--color-text-primary, #2d2d2d);
          margin-bottom: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }
        
        .footer-section-title i {
          color: var(--color-primary, #1e6674);
          font-size: 1.1rem;
        }
        
        .pdf-buttons {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          align-items: center;
        }
        
        .pdf-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          background: linear-gradient(135deg, var(--color-primary, #1e6674), var(--color-secondary, #2d2d2d));
          color: white;
          border: none;
          border-radius: 10px;
          font-weight: 600;
          font-size: 0.9rem;
          text-decoration: none;
          transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          box-shadow: 0 4px 15px rgba(30, 102, 116, 0.3);
          cursor: pointer;
          min-width: 140px;
          position: relative;
          overflow: hidden;
        }
        
        .pdf-button::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
          transition: all 0.6s ease;
        }
        
        .pdf-button:hover::before {
          left: 100%;
        }
        
        .pdf-button:hover {
          transform: translateY(-2px) scale(1.05);
          box-shadow: 0 6px 25px rgba(30, 102, 116, 0.4);
        }
        
        .pdf-button:active {
          transform: translateY(0) scale(1.02);
        }
        
        .pdf-button i {
          font-size: 1rem;
          transition: all 0.3s ease;
        }
        
        .pdf-button:hover i {
          transform: scale(1.1);
        }
        
        .social-links {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          align-items: center;
        }
        
        .social-link {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--color-primary, #1e6674);
          text-decoration: none;
          font-weight: 500;
          transition: all 0.3s ease;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          background: rgba(30, 102, 116, 0.1);
          backdrop-filter: blur(5px);
        }
        
        .social-link:hover {
          color: var(--color-secondary, #2d2d2d);
          background: rgba(30, 102, 116, 0.2);
          transform: translateY(-2px) scale(1.05);
          box-shadow: 0 4px 15px rgba(30, 102, 116, 0.2);
        }
        
        .social-link i {
          font-size: 1.2rem;
          transition: all 0.3s ease;
        }
        
        .social-link:hover i {
          transform: scale(1.1);
        }
        
        .contact-info {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        
        .contact-item {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          color: var(--color-text-secondary, #666666);
          font-size: 0.95rem;
          transition: all 0.3s ease;
        }
        
        .contact-item i {
          color: var(--color-primary, #1e6674);
          font-size: 1rem;
          min-width: 20px;
          text-align: center;
        }
        
        .contact-item:hover {
          color: var(--color-text-primary, #2d2d2d);
          transform: translateX(2px);
        }
        
        .contact-email {
          color: var(--color-primary, #1e6674);
          text-decoration: none;
          font-weight: 500;
        }
        
        .contact-email:hover {
          color: var(--color-secondary, #2d2d2d);
          text-decoration: underline;
        }
        
        /* Loading state for PDF buttons */
        .pdf-button.loading {
          pointer-events: none;
          opacity: 0.7;
        }
        
        .pdf-button.loading i {
          animation: spin 1s linear infinite;
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        /* Mobile responsive */
        @media (max-width: 768px) {
          .footer-content {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
          
          .footer-section {
            padding: 1rem;
          }
          
          .pdf-buttons {
            flex-direction: row;
            justify-content: center;
            flex-wrap: wrap;
          }
          
          .pdf-button {
            min-width: 120px;
            padding: 0.6rem 1.2rem;
            font-size: 0.85rem;
          }
          
          .social-links {
            flex-direction: row;
            justify-content: center;
            flex-wrap: wrap;
          }
          
          .contact-item {
            justify-content: flex-start;
          }
        }
        
        @media (max-width: 480px) {
          .footer-section {
            padding: 0.75rem;
            border-radius: 12px;
          }
          
          .footer-section-title {
            font-size: 1.1rem;
          }
          
          .pdf-buttons {
            flex-direction: column;
          }
          
          .pdf-button {
            min-width: 100px;
            padding: 0.5rem 1rem;
            font-size: 0.8rem;
          }
          
          .social-links {
            flex-direction: column;
            gap: 0.75rem;
          }
          
          .social-link {
            padding: 0.4rem 0.8rem;
            font-size: 0.9rem;
          }
          
          .contact-item {
            font-size: 0.9rem;
            justify-content: center;
          }
        }
        
        /* High contrast mode support */
        @media (prefers-contrast: high) {
          .footer-section {
            border: 2px solid;
          }
          
          .pdf-button,
          .social-link {
            border: 1px solid;
          }
        }
        
        /* Reduced motion support */
        @media (prefers-reduced-motion: reduce) {
          .footer-section,
          .pdf-button,
          .social-link,
          .contact-item {
            transition: none;
          }
          
          .footer-section:hover,
          .pdf-button:hover,
          .social-link:hover,
          .contact-item:hover {
            transform: none;
          }
          
          .pdf-button::before {
            display: none;
          }
        }
        
        /* Print styles */
        @media print {
          .pdf-buttons {
            display: none;
          }
          
          .footer-section {
            box-shadow: none;
            border: 1px solid #ccc;
          }
        }
      </style>
      
      <div class="footer-container">
        <div class="footer-content">
          <!-- Downloads Section -->
          <div class="footer-section">
            <h4 class="footer-section-title">
              <i class="fas fa-file-download"></i>
              <span data-i18n="footer.downloads">Downloads</span>
            </h4>
            <div class="pdf-buttons">
              <button class="pdf-button test-pdf-btn" aria-label="Generate test PDF">
                <i class="fas fa-file-pdf"></i>
                <span data-i18n="footer.testPdf">Test PDF</span>
              </button>
              <button class="pdf-button full-pdf-btn" aria-label="Generate full PDF">
                <i class="fas fa-file-pdf"></i>
                <span data-i18n="footer.fullPdf">Full PDF</span>
              </button>
            </div>
          </div>
          
          <!-- Social Links Section -->
          <div class="footer-section">
            <h4 class="footer-section-title">
              <i class="fas fa-share-alt"></i>
              <span data-i18n="footer.socialLinks">Social Links</span>
            </h4>
            <div class="social-links">
              <a href="https://t.me/IgorShingelevich" target="_blank" class="social-link" rel="noopener noreferrer">
                <i class="fab fa-telegram"></i>
                <span>IgorShingelevich</span>
              </a>
              <a href="https://github.com/IgorShingelevich" target="_blank" class="social-link" rel="noopener noreferrer">
                <i class="fab fa-github"></i>
                <span>IgorShingelevich</span>
              </a>
            </div>
          </div>
          
          <!-- Contact Details Section -->
          <div class="footer-section">
            <h4 class="footer-section-title">
              <i class="fas fa-address-card"></i>
              <span data-i18n="footer.contactDetails">Contact Details</span>
            </h4>
            <div class="contact-info">
              <div class="contact-item">
                <i class="fas fa-city"></i>
                <span data-i18n="footer.city">Moscow</span>
              </div>
              <div class="contact-item">
                <i class="fas fa-phone"></i>
                <span data-i18n="footer.phone">+7 985 546 92 39</span>
              </div>
              <div class="contact-item">
                <i class="fas fa-envelope"></i>
                <a href="mailto:shingelevich@gmail.com" class="contact-email" data-i18n="footer.email">
                  shingelevich@gmail.com
                </a>
              </div>
            </div>
          </div>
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