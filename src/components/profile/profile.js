/**
 * Profile Component - Modern Web Component
 * Displays profile information, image, and skills overview
 */

class CVProfileComponent extends HTMLElement {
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
      detail: { componentName: 'profile', element: this }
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
            
            // Stagger animation for skill icons
            const skillIcons = entry.target.querySelectorAll('.skill-icon');
            skillIcons.forEach((icon, index) => {
              setTimeout(() => {
                icon.classList.add('animate-in');
              }, index * 100);
            });
          }
        });
      }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      });

      const profileContainer = this.shadowRoot.querySelector('.profile-container');
      if (profileContainer) {
        observer.observe(profileContainer);
      }
    }
  }

  updateLanguage(language, translations) {
    this.currentLanguage = language;
    this.translations = translations;
    this.updateContent();
  }

  updateContent() {
    const aboutElement = this.shadowRoot.querySelector('[data-i18n="about"]');
    const uiToolsElement = this.shadowRoot.querySelector('[data-i18n="skills.uiTestingTools"]');
    const apiToolsElement = this.shadowRoot.querySelector('[data-i18n="skills.apiTestingTools"]');
    const functionalToolsElement = this.shadowRoot.querySelector('[data-i18n="skills.functionalTestingTools"]');
    
    if (aboutElement && this.translations.about) {
      aboutElement.textContent = this.translations.about;
    }
    
    if (uiToolsElement && this.translations.skills?.uiTestingTools) {
      uiToolsElement.textContent = this.translations.skills.uiTestingTools;
    }
    
    if (apiToolsElement && this.translations.skills?.apiTestingTools) {
      apiToolsElement.textContent = this.translations.skills.apiTestingTools;
    }
    
    if (functionalToolsElement && this.translations.skills?.functionalTestingTools) {
      functionalToolsElement.textContent = this.translations.skills.functionalTestingTools;
    }
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
          height: 100%;
        }
        
        .profile-container {
          display: flex;
          flex-direction: column;
          gap: 2rem;
          height: 100%;
          opacity: 0;
          transform: translateY(30px);
          transition: all 0.6s ease;
        }
        
        .profile-container.animate-in {
          opacity: 1;
          transform: translateY(0);
        }
        
        .profile-image-wrapper {
          display: flex;
          justify-content: center;
          margin-bottom: 1rem;
        }
        
        .profile-image {
          width: 200px;
          height: 200px;
          border-radius: 20%;
          object-fit: cover;
          object-position: center;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
          transition: all 0.4s ease;
          border: 4px solid rgba(255, 255, 255, 0.9);
          background: var(--gradient-card, linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%));
        }
        
        .profile-image:hover {
          transform: scale(1.05) rotate(2deg);
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
        }
        
        .profile-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        
        .about-section {
          background: rgba(255, 255, 255, 0.9);
          padding: 1.5rem;
          border-radius: 12px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
          transition: all 0.3s ease;
          border-left: 4px solid var(--color-primary, #1e6674);
        }
        
        .about-section:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
        }
        
        .about-text {
          font-size: 0.95rem;
          line-height: 1.6;
          color: var(--color-text-secondary, #666666);
          margin: 0;
          text-align: justify;
        }
        
        .skills-section {
          background: rgba(255, 255, 255, 0.9);
          padding: 1.5rem;
          border-radius: 12px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
          transition: all 0.3s ease;
        }
        
        .skills-section:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
        }
        
        .skills-category {
          margin-bottom: 1.5rem;
        }
        
        .skills-category:last-child {
          margin-bottom: 0;
        }
        
        .skills-title {
          font-size: 0.9rem;
          font-weight: 600;
          color: var(--color-text-primary, #2d2d2d);
          margin-bottom: 0.75rem;
          text-align: center;
        }
        
        .skills-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(45px, 1fr));
          gap: 0.75rem;
          justify-items: center;
        }
        
        .skill-icon-wrapper {
          position: relative;
          display: inline-block;
        }
        
        .skill-icon {
          width: 45px;
          height: 45px;
          object-fit: contain;
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          filter: grayscale(30%);
          opacity: 0;
          transform: translateY(20px) scale(0.8);
          border-radius: 6px;
          background: rgba(255, 255, 255, 0.5);
          padding: 2px;
        }
        
        .skill-icon.animate-in {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
        
        .skill-icon:hover {
          transform: translateY(-8px) scale(1.1);
          filter: grayscale(0%);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        }
        
        .skill-tooltip {
          position: absolute;
          bottom: -30px;
          left: 50%;
          transform: translateX(-50%);
          background: var(--color-text-primary, #2d2d2d);
          color: white;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.7rem;
          white-space: nowrap;
          opacity: 0;
          pointer-events: none;
          transition: all 0.3s ease;
          z-index: 10;
        }
        
        .skill-tooltip::before {
          content: '';
          position: absolute;
          top: -4px;
          left: 50%;
          transform: translateX(-50%);
          border-left: 4px solid transparent;
          border-right: 4px solid transparent;
          border-bottom: 4px solid var(--color-text-primary, #2d2d2d);
        }
        
        .skill-icon-wrapper:hover .skill-tooltip {
          opacity: 1;
          transform: translateX(-50%) translateY(-5px);
        }
        
        /* Mobile responsive */
        @media (max-width: 768px) {
          .profile-image {
            width: 150px;
            height: 150px;
          }
          
          .about-section,
          .skills-section {
            padding: 1rem;
          }
          
          .about-text {
            font-size: 0.9rem;
            text-align: left;
          }
          
          .skills-grid {
            grid-template-columns: repeat(auto-fit, minmax(40px, 1fr));
            gap: 0.5rem;
          }
          
          .skill-icon {
            width: 40px;
            height: 40px;
          }
        }
        
        @media (max-width: 480px) {
          .profile-image {
            width: 120px;
            height: 120px;
          }
          
          .profile-container {
            gap: 1rem;
          }
          
          .about-section,
          .skills-section {
            padding: 0.75rem;
          }
          
          .skills-grid {
            grid-template-columns: repeat(4, 1fr);
            gap: 0.4rem;
          }
          
          .skill-icon {
            width: 35px;
            height: 35px;
          }
        }
        
        /* High contrast mode support */
        @media (prefers-contrast: high) {
          .about-section,
          .skills-section {
            border: 2px solid;
          }
          
          .skill-icon {
            border: 1px solid;
          }
        }
        
        /* Reduced motion support */
        @media (prefers-reduced-motion: reduce) {
          .profile-container,
          .profile-image,
          .about-section,
          .skills-section,
          .skill-icon,
          .skill-tooltip {
            transition: none;
          }
          
          .skill-icon:hover {
            transform: none;
          }
          
          .profile-image:hover {
            transform: none;
          }
        }
        
        /* Print styles */
        @media print {
          .profile-container {
            opacity: 1 !important;
            transform: none !important;
          }
          
          .skill-icon {
            opacity: 1 !important;
            transform: none !important;
          }
          
          .skill-tooltip {
            display: none;
          }
        }
      </style>
      
      <div class="profile-container">
        <div class="profile-image-wrapper">
          <img 
            class="profile-image" 
            src="./assets/resources/img/ava1.jpg" 
            alt="Igor Shingelevich - QA Automation Engineer"
            loading="lazy"
          >
        </div>
        
        <div class="profile-content">
          <div class="about-section">
            <p class="about-text" data-i18n="about">
              Over 3+ years of experience in the IT industry in the field of testing and quality assurance,
              extensive experience in the area of WEB UI and API testing, including manual and auto-testing.
              Stack: Java 17, JUnit 5, RestAssured/WebClient, Selenium, Allure, Maven.
            </p>
          </div>
          
          <div class="skills-section">
            <div class="skills-category">
              <h3 class="skills-title" data-i18n="skills.uiTestingTools">UI Testing Automation tools</h3>
              <div class="skills-grid">
                <div class="skill-icon-wrapper">
                  <img class="skill-icon" src="./assets/resources/img/Java.svg" alt="Java" loading="lazy">
                  <div class="skill-tooltip">Java</div>
                </div>
                <div class="skill-icon-wrapper">
                  <img class="skill-icon" src="./assets/resources/img/Selenium.svg" alt="Selenium" loading="lazy">
                  <div class="skill-tooltip">Selenium</div>
                </div>
                <div class="skill-icon-wrapper">
                  <img class="skill-icon" src="./assets/resources/img/JUnit5.svg" alt="JUnit 5" loading="lazy">
                  <div class="skill-tooltip">JUnit 5</div>
                </div>
                <div class="skill-icon-wrapper">
                  <img class="skill-icon" src="./assets/resources/img/Allure_Report.svg" alt="Allure Report" loading="lazy">
                  <div class="skill-tooltip">Allure Report</div>
                </div>
              </div>
            </div>
            
            <div class="skills-category">
              <h3 class="skills-title" data-i18n="skills.apiTestingTools">REST API Testing Automation tools</h3>
              <div class="skills-grid">
                <div class="skill-icon-wrapper">
                  <img class="skill-icon" src="./assets/resources/img/Rest-Assured.svg" alt="REST Assured" loading="lazy">
                  <div class="skill-tooltip">REST Assured</div>
                </div>
                <div class="skill-icon-wrapper">
                  <img class="skill-icon" src="./assets/resources/img/WebClient.svg" alt="WebClient" loading="lazy">
                  <div class="skill-tooltip">WebClient</div>
                </div>
                <div class="skill-icon-wrapper">
                  <img class="skill-icon" src="./assets/resources/img/OpenAPI.svg" alt="OpenAPI" loading="lazy">
                  <div class="skill-tooltip">OpenAPI</div>
                </div>
              </div>
            </div>
            
            <div class="skills-category">
              <h3 class="skills-title" data-i18n="skills.functionalTestingTools">Functional Testing tools</h3>
              <div class="skills-grid">
                <div class="skill-icon-wrapper">
                  <img class="skill-icon" src="./assets/resources/img/Maven.svg" alt="Maven" loading="lazy">
                  <div class="skill-tooltip">Maven</div>
                </div>
                <div class="skill-icon-wrapper">
                  <img class="skill-icon" src="./assets/resources/img/JUnit_Pioneer.svg" alt="JUnit Pioneer" loading="lazy">
                  <div class="skill-tooltip">JUnit Pioneer</div>
                </div>
                <div class="skill-icon-wrapper">
                  <img class="skill-icon" src="./assets/resources/img/AssertJ.svg" alt="AssertJ" loading="lazy">
                  <div class="skill-tooltip">AssertJ</div>
                </div>
                <div class="skill-icon-wrapper">
                  <img class="skill-icon" src="./assets/resources/img/Browserstack.svg" alt="BrowserStack" loading="lazy">
                  <div class="skill-tooltip">BrowserStack</div>
                </div>
                <div class="skill-icon-wrapper">
                  <img class="skill-icon" src="./assets/resources/img/Datagrip.png" alt="DataGrip" loading="lazy">
                  <div class="skill-tooltip">DataGrip</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  disconnectedCallback() {
    // Clean up if needed
  }
}

// Register the custom element immediately
if (!customElements.get('cv-profile')) {
  customElements.define('cv-profile', CVProfileComponent);
}

// Make available globally for GitHub Pages compatibility
if (typeof window !== 'undefined') {
  window.CVProfileComponent = CVProfileComponent;
}