/**
 * Skills Component - Modern Web Component
 * Displays technical skills, stack, languages, and soft skills
 */

class CVSkillsComponent extends HTMLElement {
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
      detail: { componentName: 'skills', element: this }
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
            
            // Stagger animation for skill items
            const items = entry.target.querySelectorAll('.skill-category, .skill-item');
            items.forEach((item, index) => {
              setTimeout(() => {
                item.classList.add('animate-in');
              }, index * 100);
            });
          }
        });
      }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      });

      const container = this.shadowRoot.querySelector('.skills-container');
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
    // Update section titles
    const stackTitle = this.shadowRoot.querySelector('[data-i18n="stack"]');
    const languagesTitle = this.shadowRoot.querySelector('[data-i18n="languages"]');
    const hardSkillsTitle = this.shadowRoot.querySelector('[data-i18n="hardSkills"]');
    const softSkillsTitle = this.shadowRoot.querySelector('[data-i18n="softSkills"]');
    
    if (stackTitle && this.translations.stack) {
      stackTitle.textContent = this.translations.stack;
    }
    
    if (languagesTitle && this.translations.languages) {
      languagesTitle.textContent = this.translations.languages;
    }
    
    if (hardSkillsTitle && this.translations.hardSkills) {
      hardSkillsTitle.textContent = this.translations.hardSkills;
    }
    
    if (softSkillsTitle && this.translations.softSkills) {
      softSkillsTitle.textContent = this.translations.softSkills;
    }
    
    // Update content
    this.renderSkillsContent();
  }

  renderSkillsContent() {
    if (!this.translations) return;
    
    // Render stack
    const stackList = this.shadowRoot.querySelector('.stack-list');
    if (stackList && this.translations.stackList) {
      stackList.innerHTML = this.translations.stackList.map(skill => `
        <li class="skill-item">${skill}</li>
      `).join('');
    }
    
    // Render languages
    const languagesList = this.shadowRoot.querySelector('.languages-list');
    if (languagesList && this.translations.languagesList) {
      languagesList.innerHTML = this.translations.languagesList.map(lang => `
        <li class="skill-item">${lang}</li>
      `).join('');
    }
    
    // Render hard skills
    const hardSkillsContainer = this.shadowRoot.querySelector('.hard-skills-content');
    if (hardSkillsContainer && this.translations.hardSkillsContent) {
      hardSkillsContainer.innerHTML = this.translations.hardSkillsContent.map(category => `
        <div class="skill-category">
          <h4 class="skill-category-title">${category.title}</h4>
          <ul class="skill-category-items">
            ${category.items.map(item => `
              <li class="skill-category-item">${item}</li>
            `).join('')}
          </ul>
        </div>
      `).join('');
    }
    
    // Render soft skills
    const softSkillsContainer = this.shadowRoot.querySelector('.soft-skills-content');
    if (softSkillsContainer && this.translations.softSkillsContent) {
      softSkillsContainer.innerHTML = this.translations.softSkillsContent.map(category => `
        <div class="skill-category">
          <h4 class="skill-category-title">${category.title}</h4>
          <ul class="skill-category-items">
            ${category.items.map(item => `
              <li class="skill-category-item">${item}</li>
            `).join('')}
          </ul>
        </div>
      `).join('');
    }
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
        }
        
        .skills-container {
          opacity: 0;
          transform: translateY(30px);
          transition: all 0.6s ease;
        }
        
        .skills-container.animate-in {
          opacity: 1;
          transform: translateY(0);
        }
        
        .skills-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
          margin-bottom: 3rem;
        }
        
        .skills-section {
          background: linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%);
          padding: 1.5rem;
          border-radius: 16px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          border-left: 4px solid var(--color-primary, #1e6674);
        }
        
        .skills-section:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 30px rgba(0, 0, 0, 0.15);
        }
        
        .section-title {
          font-size: 1.5rem;
          font-weight: 600;
          color: var(--color-text-primary, #2d2d2d);
          margin-bottom: 1.5rem;
          padding-bottom: 0.5rem;
          border-bottom: 2px solid var(--color-primary, #1e6674);
          position: relative;
        }
        
        .section-title::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          width: 40px;
          height: 2px;
          background: var(--color-secondary, #2d2d2d);
        }
        
        .skill-item {
          background: var(--color-surface-elevated, #f8f9fa);
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-size: 0.9rem;
          color: var(--color-text-secondary, #666666);
          transition: all 0.3s ease;
          border-left: 3px solid var(--color-primary, #1e6674);
          margin-bottom: 0.5rem;
          list-style: none;
          opacity: 0;
          transform: translateX(-20px);
        }
        
        .skill-item.animate-in {
          opacity: 1;
          transform: translateX(0);
        }
        
        .skill-item:hover {
          background: var(--color-surface, #ffffff);
          transform: translateX(4px);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }
        
        .stack-list,
        .languages-list {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 0.5rem;
          margin: 0;
          padding: 0;
        }
        
        .full-width-section {
          background: linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%);
          padding: 2rem;
          border-radius: 20px;
          box-shadow: 0 6px 30px rgba(0, 0, 0, 0.1);
          margin-bottom: 2rem;
          border: 1px solid rgba(255, 255, 255, 0.5);
        }
        
        .full-width-title {
          font-size: 2rem;
          font-weight: 600;
          color: var(--color-text-primary, #2d2d2d);
          margin-bottom: 2rem;
          text-align: center;
          padding-bottom: 1rem;
          border-bottom: 3px solid var(--color-primary, #1e6674);
          position: relative;
        }
        
        .full-width-title::after {
          content: '';
          position: absolute;
          bottom: -3px;
          left: 50%;
          transform: translateX(-50%);
          width: 80px;
          height: 3px;
          background: var(--color-secondary, #2d2d2d);
        }
        
        .skill-category {
          margin-bottom: 2rem;
          opacity: 0;
          transform: translateY(20px);
          transition: all 0.6s ease;
        }
        
        .skill-category.animate-in {
          opacity: 1;
          transform: translateY(0);
        }
        
        .skill-category:last-child {
          margin-bottom: 0;
        }
        
        .skill-category-title {
          font-size: 1.2rem;
          font-weight: 700;
          color: var(--color-primary, #1e6674);
          margin-bottom: 1rem;
          position: relative;
          padding-left: 1rem;
        }
        
        .skill-category-title::before {
          content: '●';
          position: absolute;
          left: 0;
          color: var(--color-secondary, #2d2d2d);
          font-size: 1.5rem;
          line-height: 1;
        }
        
        .skill-category-items {
          margin: 0;
          padding: 0;
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        
        .skill-category-item {
          position: relative;
          padding-left: 1.5rem;
          color: var(--color-text-secondary, #666666);
          line-height: 1.5;
          transition: all 0.3s ease;
          font-size: 0.95rem;
        }
        
        .skill-category-item::before {
          content: '✓';
          position: absolute;
          left: 0;
          color: var(--color-primary, #1e6674);
          font-weight: bold;
          font-size: 1rem;
        }
        
        .skill-category-item:hover {
          color: var(--color-text-primary, #2d2d2d);
          transform: translateX(4px);
        }
        
        /* Mobile responsive */
        @media (max-width: 768px) {
          .skills-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
          
          .skills-section {
            padding: 1rem;
          }
          
          .full-width-section {
            padding: 1.5rem;
            border-radius: 16px;
          }
          
          .full-width-title {
            font-size: 1.75rem;
          }
          
          .section-title {
            font-size: 1.3rem;
          }
          
          .stack-list,
          .languages-list {
            grid-template-columns: 1fr;
          }
        }
        
        @media (max-width: 480px) {
          .skills-section {
            padding: 0.75rem;
            border-radius: 12px;
          }
          
          .full-width-section {
            padding: 1rem;
            border-radius: 12px;
          }
          
          .full-width-title {
            font-size: 1.5rem;
            margin-bottom: 1.5rem;
          }
          
          .section-title {
            font-size: 1.2rem;
            margin-bottom: 1rem;
          }
          
          .skill-category-title {
            font-size: 1.1rem;
          }
          
          .skill-category-item {
            font-size: 0.9rem;
          }
        }
        
        /* High contrast mode support */
        @media (prefers-contrast: high) {
          .skills-section,
          .full-width-section {
            border: 2px solid;
          }
          
          .skill-item {
            border: 1px solid;
          }
        }
        
        /* Reduced motion support */
        @media (prefers-reduced-motion: reduce) {
          .skills-container,
          .skills-section,
          .skill-category,
          .skill-item,
          .skill-category-item {
            transition: none;
          }
          
          .skills-section:hover,
          .skill-item:hover,
          .skill-category-item:hover {
            transform: none;
          }
        }
        
        /* Print styles */
        @media print {
          .skills-container {
            opacity: 1 !important;
            transform: none !important;
          }
          
          .skill-category,
          .skill-item {
            opacity: 1 !important;
            transform: none !important;
          }
          
          .skills-section,
          .full-width-section {
            box-shadow: none;
            border: 1px solid #ccc;
            break-inside: avoid;
            page-break-inside: avoid;
          }
          
          .skills-grid {
            grid-template-columns: 1fr;
          }
        }
      </style>
      
      <div class="skills-container">
        <!-- Quick Skills Grid -->
        <div class="skills-grid">
          <div class="skills-section">
            <h3 class="section-title" data-i18n="stack">Stack</h3>
            <ul class="stack-list">
              <!-- Stack items will be rendered here -->
            </ul>
          </div>
          
          <div class="skills-section">
            <h3 class="section-title" data-i18n="languages">Languages</h3>
            <ul class="languages-list">
              <!-- Language items will be rendered here -->
            </ul>
          </div>
        </div>
        
        <!-- Hard Skills Section -->
        <div class="full-width-section">
          <h2 class="full-width-title" data-i18n="hardSkills">Hard Skills</h2>
          <div class="hard-skills-content">
            <!-- Hard skills content will be rendered here -->
          </div>
        </div>
        
        <!-- Soft Skills Section -->
        <div class="full-width-section">
          <h2 class="full-width-title" data-i18n="softSkills">Soft Skills</h2>
          <div class="soft-skills-content">
            <!-- Soft skills content will be rendered here -->
          </div>
        </div>
      </div>
    `;
    
    // Initial render with default content
    this.renderSkillsContent();
  }

  disconnectedCallback() {
    // Clean up if needed
  }
}

// Register the custom element immediately
if (!customElements.get('cv-skills')) {
  customElements.define('cv-skills', CVSkillsComponent);
}

// Make available globally for GitHub Pages compatibility
if (typeof window !== 'undefined') {
  window.CVSkillsComponent = CVSkillsComponent;
}