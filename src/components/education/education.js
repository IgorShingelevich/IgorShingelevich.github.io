/**
 * Education Component - Modern Web Component
 * Displays educational background and qualifications
 */

class CVEducationComponent extends HTMLElement {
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
    this.setupIntersectionObserver();
    
    // Listen for i18n events
    document.addEventListener('languageChanged', (event) => {
      this.updateLanguage(event.detail.language, event.detail.translations);
    });
    
    // Dispatch component loaded event
    document.dispatchEvent(new CustomEvent('componentLoaded', {
      detail: { componentName: 'education', element: this }
    }));
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (name === 'language' && oldValue !== newValue) {
      this.currentLanguage = newValue;
      this.updateContent();
    }
  }

  setupIntersectionObserver() {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-in');
            
            // Stagger animation for education items
            const items = entry.target.querySelectorAll('.education-item');
            items.forEach((item, index) => {
              setTimeout(() => {
                item.classList.add('animate-in');
              }, index * 150);
            });
          }
        });
      }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      });

      const container = this.shadowRoot.querySelector('.education-container');
      if (container) {
        observer.observe(container);
      }
    }
  }

  updateLanguage(language, translations) {
    this.currentLanguage = language;
    this.translations = translations;
    this.updateContent();
  }

  updateContent() {
    const titleElement = this.shadowRoot.querySelector('[data-i18n="education"]');
    
    if (titleElement && this.translations.education) {
      titleElement.textContent = this.translations.education;
    }
    
    // Update education content
    if (this.translations.educationContent) {
      this.renderEducationItems();
    }
  }

  renderEducationItems() {
    const container = this.shadowRoot.querySelector('.education-list');
    if (!container || !this.translations.educationContent) return;
    
    container.innerHTML = this.translations.educationContent.map((edu, index) => `
      <div class="education-item" style="animation-delay: ${index * 0.15}s">
        <div class="education-year">
          <i class="fas fa-calendar-alt"></i>
          ${edu.year}
        </div>
        <div class="education-institution">
          <i class="fas fa-graduation-cap"></i>
          ${edu.institution}
        </div>
        ${edu.degree ? `<div class="education-degree">${edu.degree}</div>` : ''}
      </div>
    `).join('');
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
        }
        
        .education-container {
          opacity: 0;
          transform: translateY(30px);
          transition: all 0.6s ease;
        }
        
        .education-container.animate-in {
          opacity: 1;
          transform: translateY(0);
        }
        
        .section-title {
          font-size: 2rem;
          font-weight: 600;
          color: var(--color-text-primary, #2d2d2d);
          margin-bottom: 2rem;
          padding-bottom: 0.5rem;
          border-bottom: 3px solid var(--color-primary, #1e6674);
          position: relative;
        }
        
        .section-title::after {
          content: '';
          position: absolute;
          bottom: -3px;
          left: 0;
          width: 60px;
          height: 3px;
          background: var(--color-secondary, #2d2d2d);
        }
        
        .education-list {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        
        .education-item {
          background: linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%);
          padding: 1.5rem;
          border-radius: 16px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          border-left: 4px solid var(--color-primary, #1e6674);
          opacity: 0;
          transform: translateY(20px);
          position: relative;
          overflow: hidden;
        }
        
        .education-item::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 2px;
          background: linear-gradient(
            90deg, 
            var(--color-primary, #1e6674), 
            var(--color-secondary, #2d2d2d)
          );
        }
        
        .education-item.animate-in {
          opacity: 1;
          transform: translateY(0);
        }
        
        .education-item:hover {
          transform: translateY(-4px) scale(1.02);
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
        }
        
        .education-year {
          font-size: 1rem;
          color: var(--color-text-light, #999999);
          font-weight: 500;
          margin-bottom: 0.5rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .education-year i {
          color: var(--color-primary, #1e6674);
          font-size: 0.9rem;
        }
        
        .education-institution {
          font-size: 1.2rem;
          font-weight: 700;
          color: var(--color-primary, #1e6674);
          margin-bottom: 0.5rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          line-height: 1.3;
        }
        
        .education-institution i {
          color: var(--color-secondary, #2d2d2d);
          font-size: 1.1rem;
        }
        
        .education-degree {
          font-size: 1rem;
          font-weight: 500;
          color: var(--color-text-secondary, #666666);
          line-height: 1.4;
        }
        
        /* Achievement badges */
        .education-item:first-child::after {
          content: '🎓';
          position: absolute;
          top: 1rem;
          right: 1rem;
          font-size: 1.5rem;
          opacity: 0.7;
          transition: all 0.3s ease;
        }
        
        .education-item:first-child:hover::after {
          opacity: 1;
          transform: scale(1.1);
        }
        
        /* Mobile responsive */
        @media (max-width: 768px) {
          .section-title {
            font-size: 1.75rem;
            margin-bottom: 1.5rem;
          }
          
          .education-item {
            padding: 1rem;
          }
          
          .education-institution {
            font-size: 1.1rem;
          }
          
          .education-year,
          .education-institution {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.25rem;
          }
          
          .education-item:hover {
            transform: translateY(-2px) scale(1.01);
          }
        }
        
        @media (max-width: 480px) {
          .section-title {
            font-size: 1.5rem;
          }
          
          .education-item {
            padding: 0.75rem;
            border-radius: 12px;
          }
          
          .education-institution {
            font-size: 1rem;
          }
          
          .education-year {
            font-size: 0.9rem;
          }
          
          .education-degree {
            font-size: 0.9rem;
          }
          
          .education-item:first-child::after {
            top: 0.75rem;
            right: 0.75rem;
            font-size: 1.2rem;
          }
        }
        
        /* High contrast mode support */
        @media (prefers-contrast: high) {
          .education-item {
            border: 2px solid;
          }
        }
        
        /* Reduced motion support */
        @media (prefers-reduced-motion: reduce) {
          .education-container,
          .education-item {
            transition: none;
          }
          
          .education-item:hover {
            transform: none;
          }
          
          .education-item:first-child:hover::after {
            transform: none;
          }
        }
        
        /* Print styles */
        @media print {
          .education-container {
            opacity: 1 !important;
            transform: none !important;
          }
          
          .education-item {
            opacity: 1 !important;
            transform: none !important;
            box-shadow: none;
            border: 1px solid #ccc;
            break-inside: avoid;
            page-break-inside: avoid;
          }
          
          .education-item:first-child::after {
            display: none;
          }
        }
      </style>
      
      <div class="education-container">
        <h2 class="section-title" data-i18n="education">Education</h2>
        <div class="education-list">
          <!-- Education items will be rendered here by updateContent -->
        </div>
      </div>
    `;
    
    // Initial render with default content
    this.renderEducationItems();
  }

  disconnectedCallback() {
    // Clean up if needed
  }
}

// Register the custom element immediately
if (!customElements.get('cv-education')) {
  customElements.define('cv-education', CVEducationComponent);
}

// Make available globally for GitHub Pages compatibility
if (typeof window !== 'undefined') {
  window.CVEducationComponent = CVEducationComponent;
}