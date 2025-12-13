/**
 * Experience Component - Modern Web Component
 * Displays work experience in a timeline format
 */

class CVExperienceComponent extends HTMLElement {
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
      detail: { componentName: 'experience', element: this }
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
            
            // Stagger animation for experience items
            const items = entry.target.querySelectorAll('.experience-item');
            items.forEach((item, index) => {
              setTimeout(() => {
                item.classList.add('animate-in');
              }, index * 200);
            });
          }
        });
      }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      });

      const container = this.shadowRoot.querySelector('.experience-container');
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
    const titleElement = this.shadowRoot.querySelector('[data-i18n="experience"]');
    
    if (titleElement && this.translations.experience) {
      titleElement.textContent = this.translations.experience;
    }
    
    // Update experience content
    if (this.translations.experienceContent) {
      this.renderExperienceItems();
    }
  }

  renderExperienceItems() {
    const timeline = this.shadowRoot.querySelector('.experience-timeline');
    if (!timeline || !this.translations.experienceContent) return;
    
    timeline.innerHTML = this.translations.experienceContent.map((exp, index) => `
      <div class="experience-item" style="animation-delay: ${index * 0.2}s">
        <div class="experience-period">
          <i class="fas fa-calendar-alt"></i>
          ${exp.period}
        </div>
        <div class="experience-company">
          <i class="fas fa-building"></i>
          ${exp.company}
        </div>
        <div class="experience-position">
          <i class="fas fa-user"></i>
          ${exp.position}
        </div>
        ${exp.project ? `<div class="experience-project">
          <i class="fas fa-project-diagram"></i>
          ${exp.project}
        </div>` : ''}
        <div class="experience-responsibilities">
          ${exp.responsibilities.map(resp => `
            <div class="responsibility-item">
              <div class="responsibility-title">${resp.title}</div>
              <div class="responsibility-description">${resp.description}</div>
            </div>
          `).join('')}
        </div>
        ${exp.tools ? `<div class="experience-tools">
          <i class="fas fa-tools"></i>
          <strong>${exp.tools}</strong>
        </div>` : ''}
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
        
        .experience-container {
          opacity: 0;
          transform: translateY(30px);
          transition: all 0.6s ease;
        }
        
        .experience-container.animate-in {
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
        
        .experience-timeline {
          position: relative;
          padding-left: 2rem;
        }
        
        .experience-timeline::before {
          content: '';
          position: absolute;
          left: 1rem;
          top: 0;
          bottom: 0;
          width: 3px;
          background: linear-gradient(
            to bottom,
            var(--color-primary, #1e6674),
            var(--color-secondary, #2d2d2d)
          );
          border-radius: 1.5px;
        }
        
        .experience-item {
          position: relative;
          margin-bottom: 3rem;
          padding: 1.5rem;
          background: linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%);
          border-radius: 16px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          border-left: 4px solid var(--color-primary, #1e6674);
          opacity: 0;
          transform: translateX(-50px);
        }
        
        .experience-item.animate-in {
          opacity: 1;
          transform: translateX(0);
        }
        
        .experience-item::before {
          content: '';
          position: absolute;
          left: calc(-2rem - 8px);
          top: 1.5rem;
          width: 16px;
          height: 16px;
          background: var(--color-primary, #1e6674);
          border-radius: 50%;
          border: 4px solid white;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
          z-index: 1;
        }
        
        .experience-item:hover {
          transform: translateX(8px);
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
        }
        
        .experience-item:last-child {
          margin-bottom: 0;
        }
        
        .experience-period {
          font-size: 0.9rem;
          color: var(--color-text-light, #999999);
          font-weight: 500;
          margin-bottom: 0.5rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .experience-period i {
          color: var(--color-primary, #1e6674);
        }
        
        .experience-company {
          font-size: 1.3rem;
          font-weight: 700;
          color: var(--color-primary, #1e6674);
          margin-bottom: 0.5rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .experience-position {
          font-size: 1.1rem;
          font-weight: 600;
          color: var(--color-text-secondary, #666666);
          margin-bottom: 1rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .experience-project {
          font-size: 0.95rem;
          color: var(--color-text-secondary, #666666);
          margin-bottom: 1.5rem;
          padding: 1rem;
          background: rgba(30, 102, 116, 0.05);
          border-radius: 8px;
          border-left: 3px solid var(--color-primary, #1e6674);
          line-height: 1.6;
          display: flex;
          align-items: flex-start;
          gap: 0.5rem;
        }
        
        .experience-project i {
          color: var(--color-primary, #1e6674);
          margin-top: 0.2rem;
          flex-shrink: 0;
        }
        
        .experience-tools {
          font-size: 0.9rem;
          color: var(--color-text-secondary, #666666);
          margin-top: 1.5rem;
          padding: 0.75rem;
          background: rgba(45, 45, 45, 0.03);
          border-radius: 6px;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .experience-tools i {
          color: var(--color-primary, #1e6674);
          flex-shrink: 0;
        }
        
        .experience-tools strong {
          color: var(--color-text-primary, #2d2d2d);
          font-weight: 600;
        }
        
        .experience-responsibilities {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        
        .responsibility-item {
          position: relative;
          padding-left: 1.5rem;
          transition: all 0.3s ease;
        }
        
        .responsibility-item::before {
          content: '▸';
          position: absolute;
          left: 0;
          top: 0;
          color: var(--color-primary, #1e6674);
          font-weight: bold;
          font-size: 1.1rem;
          transition: all 0.3s ease;
        }
        
        .responsibility-item:hover::before {
          transform: scale(1.2) translateX(2px);
        }
        
        .responsibility-title {
          font-weight: 600;
          color: var(--color-text-primary, #2d2d2d);
          margin-bottom: 0.3rem;
          font-size: 1rem;
        }
        
        .responsibility-description {
          color: var(--color-text-secondary, #666666);
          line-height: 1.6;
          font-size: 0.95rem;
          text-align: justify;
        }
        
        /* Hover effects */
        .responsibility-item:hover {
          transform: translateX(4px);
        }
        
        .responsibility-item:hover .responsibility-title {
          color: var(--color-primary, #1e6674);
        }
        
        /* Mobile responsive */
        @media (max-width: 768px) {
          .experience-timeline {
            padding-left: 1.5rem;
          }
          
          .experience-timeline::before {
            left: 0.75rem;
            width: 2px;
          }
          
          .experience-item {
            padding: 1rem;
            margin-bottom: 2rem;
          }
          
          .experience-item::before {
            left: calc(-1.5rem - 6px);
            width: 12px;
            height: 12px;
            border: 3px solid white;
          }
          
          .experience-item:hover {
            transform: translateX(4px);
          }
          
          .section-title {
            font-size: 1.75rem;
            margin-bottom: 1.5rem;
          }
          
          .experience-company {
            font-size: 1.2rem;
          }
          
          .experience-position {
            font-size: 1rem;
          }
          
          .experience-project {
            font-size: 0.9rem;
            padding: 0.75rem;
            margin-bottom: 1rem;
          }
          
          .experience-tools {
            font-size: 0.85rem;
            padding: 0.5rem;
            margin-top: 1rem;
          }
          
          .responsibility-description {
            text-align: left;
          }
        }
        
        @media (max-width: 480px) {
          .experience-timeline {
            padding-left: 1rem;
          }
          
          .experience-timeline::before {
            left: 0.5rem;
          }
          
          .experience-item {
            padding: 0.75rem;
            border-radius: 12px;
          }
          
          .experience-item::before {
            left: calc(-1rem - 6px);
            width: 10px;
            height: 10px;
            border: 2px solid white;
          }
          
          .section-title {
            font-size: 1.5rem;
          }
          
          .experience-period,
          .experience-company,
          .experience-position {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.25rem;
          }
          
          .experience-project {
            font-size: 0.85rem;
            padding: 0.5rem;
            flex-direction: column;
            gap: 0.5rem;
          }
          
          .experience-project i {
            align-self: flex-start;
          }
          
          .experience-tools {
            font-size: 0.8rem;
            padding: 0.5rem;
            flex-direction: column;
            gap: 0.25rem;
            align-items: flex-start;
          }
          
          .experience-tools i {
            align-self: flex-start;
          }
          
          .responsibility-item {
            padding-left: 1rem;
          }
        }
        
        /* High contrast mode support */
        @media (prefers-contrast: high) {
          .experience-item {
            border: 2px solid;
          }
          
          .experience-timeline::before {
            background: currentColor;
          }
        }
        
        /* Reduced motion support */
        @media (prefers-reduced-motion: reduce) {
          .experience-container,
          .experience-item,
          .responsibility-item {
            transition: none;
          }
          
          .experience-item:hover {
            transform: none;
          }
          
          .responsibility-item:hover {
            transform: none;
          }
        }
        
        /* Print styles */
        @media print {
          .experience-container {
            opacity: 1 !important;
            transform: none !important;
          }
          
          .experience-item {
            opacity: 1 !important;
            transform: none !important;
            box-shadow: none;
            border: 1px solid #ccc;
            break-inside: avoid;
            page-break-inside: avoid;
          }
          
          .experience-timeline::before {
            display: none;
          }
          
          .experience-item::before {
            display: none;
          }
        }
      </style>
      
      <div class="experience-container">
        <h2 class="section-title" data-i18n="experience">Work Experience</h2>
        <div class="experience-timeline">
          <!-- Experience items will be rendered here by updateContent -->
        </div>
      </div>
    `;
    
    // Initial render with default content
    this.renderExperienceItems();
  }

  disconnectedCallback() {
    // Clean up if needed
  }
}

// Register the custom element immediately
if (!customElements.get('cv-experience')) {
  customElements.define('cv-experience', CVExperienceComponent);
}

// Make available globally for GitHub Pages compatibility
if (typeof window !== 'undefined') {
  window.CVExperienceComponent = CVExperienceComponent;
}