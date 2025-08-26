# Modern CV Site Design Document

## Overview

This document outlines the design and implementation strategy for modernizing Igor Shingelevich's CV website. The goal is to transform the current static dual-language website into a more sophisticated single-page application that follows contemporary web development standards while preserving all existing functionality.

### Project Goals
- Modernize the current static HTML/CSS/JS structure using contemporary web development patterns
- Implement proper internationalization (i18n) system replacing separate HTML files
- Adopt modern component-based architecture with reusable UI components
- Enhance user experience with smooth transitions and modern UI patterns
- Maintain all existing functionality (PDF generation, responsive design, multilingual support)
- Improve maintainability and code organization

### Target Branch
**Implementation of Modern HTML** - dedicated branch for the modernized static HTML implementation

## Architecture

### Component-Based Structure

The new architecture will follow a modular component-based approach while remaining a static single-page application:

```mermaid
graph TB
    A[index.html] --> B[App Container]
    B --> C[Header Component]
    B --> D[Main Content Component]
    B --> E[Footer Component]
    
    C --> F[Language Switcher]
    C --> G[Navigation]
    
    D --> H[Profile Section]
    D --> I[Skills Section]
    D --> J[Experience Section]
    D --> K[Education Section]
    
    E --> L[Contact Links]
    E --> M[PDF Generator]
    
    N[Localization System] --> C
    N --> D
    N --> E
    
    O[Theme System] --> P[CSS Custom Properties]
    O --> Q[Component Styles]
```

### Modern File Structure

```
├── index.html                 # Single entry point
├── src/
│   ├── components/            # Reusable UI components
│   │   ├── header/
│   │   │   ├── header.js
│   │   │   └── header.css
│   │   ├── profile/
│   │   │   ├── profile.js
│   │   │   └── profile.css
│   │   ├── skills/
│   │   │   ├── skills.js
│   │   │   └── skills.css
│   │   ├── experience/
│   │   │   ├── experience.js
│   │   │   └── experience.css
│   │   └── footer/
│   │       ├── footer.js
│   │       └── footer.css
│   ├── utils/
│   │   ├── i18n.js            # Internationalization system
│   │   ├── pdf-generator.js   # Enhanced PDF generation
│   │   └── theme-manager.js   # Theme management
│   ├── styles/
│   │   ├── main.css          # Global styles and CSS custom properties
│   │   ├── components.css    # Component-specific styles
│   │   └── responsive.css    # Media queries and responsive design
│   ├── locales/
│   │   ├── en.json           # English translations
│   │   └── ru.json           # Russian translations
│   └── app.js                # Main application logic
└── assets/
    ├── images/               # Profile images and icons
    └── fonts/                # Local font files (if needed)
```

## Technology Stack & Dependencies

### Core Technologies
- **HTML5**: Semantic structure with modern elements and accessibility features
- **CSS3**: Modern CSS with custom properties, CSS Grid, Flexbox, and CSS modules approach
- **Vanilla JavaScript (ES6+)**: Modern JavaScript with modules, classes, and async/await
- **Web Components**: Custom elements for reusable components
- **CSS Custom Properties**: Dynamic theming and consistent design tokens

### External Libraries
- **html2pdf.js** or **jsPDF + html2canvas**: Client-side PDF generation
- **Font Awesome**: Icon library
- **Google Fonts**: Typography (Montserrat, Inter)

### Modern Development Features
- ES6 Modules for code organization
- CSS Custom Properties for theming
- Web Components for reusable UI elements
- Intersection Observer API for animations
- LocalStorage for user preferences
- Service Worker for offline capabilities (optional)

## Component Architecture

### Header Component
```javascript
class HeaderComponent extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }
  
  connectedCallback() {
    this.render();
    this.setupEventListeners();
  }
  
  render() {
    this.shadowRoot.innerHTML = `
      <style>
        /* Component-specific styles */
      </style>
      <header class="header">
        <div class="header-content">
          <h1 data-i18n="name"></h1>
          <h2 data-i18n="title"></h2>
        </div>
        <language-switcher></language-switcher>
      </header>
    `;
  }
}
```

### Language Switcher Component
```javascript
class LanguageSwitcherComponent extends HTMLElement {
  constructor() {
    super();
    this.currentLang = localStorage.getItem('preferred-language') || 'en';
  }
  
  connectedCallback() {
    this.render();
    this.setupEventListeners();
  }
  
  switchLanguage(lang) {
    this.currentLang = lang;
    localStorage.setItem('preferred-language', lang);
    document.dispatchEvent(new CustomEvent('language-changed', { 
      detail: { language: lang } 
    }));
  }
}
```

### Profile Section Component
```javascript
class ProfileSectionComponent extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }
  
  connectedCallback() {
    this.render();
    this.setupAnimations();
  }
  
  setupAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
        }
      });
    });
    
    observer.observe(this);
  }
}
```

## Internationalization System

### I18n Manager
```javascript
class I18nManager {
  constructor() {
    this.currentLanguage = 'en';
    this.translations = {};
    this.observers = [];
  }
  
  async loadTranslations(lang) {
    try {
      const response = await fetch(`/src/locales/${lang}.json`);
      this.translations[lang] = await response.json();
    } catch (error) {
      console.error(`Failed to load translations for ${lang}:`, error);
    }
  }
  
  translate(key, lang = this.currentLanguage) {
    return this.translations[lang]?.[key] || key;
  }
  
  async setLanguage(lang) {
    if (!this.translations[lang]) {
      await this.loadTranslations(lang);
    }
    
    this.currentLanguage = lang;
    this.updateDOM();
    document.documentElement.lang = lang;
    document.dispatchEvent(new CustomEvent('language-changed', { 
      detail: { language: lang } 
    }));
  }
  
  updateDOM() {
    document.querySelectorAll('[data-i18n]').forEach(element => {
      const key = element.getAttribute('data-i18n');
      element.textContent = this.translate(key);
    });
  }
}
```

### Translation Files Structure
```json
// en.json
{
  "name": "Igor Shingelevich",
  "title": "QA Automation Engineer",
  "about": "Over 3+ years of experience in the IT industry...",
  "education": "Education",
  "experience": "Work Experience",
  "skills": {
    "ui_testing": "UI Testing Automation tools",
    "api_testing": "REST API Testing Automation tools",
    "functional_testing": "Functional Testing tools"
  },
  "pdf": {
    "generating": "Generating PDF...",
    "success": "PDF generated successfully!",
    "error": "Failed to generate PDF"
  }
}
```

```json
// ru.json
{
  "name": "Игорь Шингелевич",
  "title": "Инженер по автоматизации тестирования",
  "about": "Более 3+ лет опыта работы в ИТ-индустрии...",
  "education": "Образование",
  "experience": "Опыт работы",
  "skills": {
    "ui_testing": "Инструменты автоматизации тестирования Web UI",
    "api_testing": "Инструменты автоматизации тестирования REST API",
    "functional_testing": "Инструменты функционального тестирования"
  },
  "pdf": {
    "generating": "Генерация PDF...",
    "success": "PDF успешно создан!",
    "error": "Ошибка при создании PDF"
  }
}
```

## Styling Strategy

### CSS Custom Properties Theme System
```css
:root {
  /* Color Palette */
  --color-primary: #1e6674;
  --color-secondary: #2d2d2d;
  --color-background-light: #fafafa;
  --color-background-dark: #2d2d2d;
  --color-surface: #ffffff;
  --color-text-primary: #2d2d2d;
  --color-text-secondary: #666666;
  
  /* Gradients */
  --gradient-header: linear-gradient(to bottom right, #B0BEC5, #CFD8DC, #ECEFF1);
  --gradient-sidebar: linear-gradient(to right, #B0BEC5, #CFD8DC);
  
  /* Typography */
  --font-family-primary: 'Montserrat', sans-serif;
  --font-size-base: 1rem;
  --font-size-large: 1.25rem;
  --font-size-xl: 2rem;
  
  /* Spacing */
  --space-xs: 0.5rem;
  --space-sm: 1rem;
  --space-md: 1.5rem;
  --space-lg: 2rem;
  --space-xl: 3rem;
  
  /* Layout */
  --container-max-width: 1200px;
  --border-radius: 8px;
  --border-radius-large: 20px;
  
  /* Transitions */
  --transition-fast: 0.2s ease;
  --transition-normal: 0.3s ease;
  --transition-slow: 0.5s ease;
}
```

### Modern CSS Grid Layout
```css
.app-container {
  display: grid;
  grid-template-areas: 
    "header header"
    "sidebar main"
    "footer footer";
  grid-template-columns: minmax(300px, 1fr) 2fr;
  grid-template-rows: auto 1fr auto;
  min-height: 100vh;
}

.header { grid-area: header; }
.sidebar { grid-area: sidebar; }
.main { grid-area: main; }
.footer { grid-area: footer; }

@media (max-width: 768px) {
  .app-container {
    grid-template-areas: 
      "header"
      "main"
      "footer";
    grid-template-columns: 1fr;
  }
  
  .sidebar {
    order: 2;
  }
}
```

### Component-Based CSS Architecture
```css
/* Component base classes */
.component {
  --component-padding: var(--space-md);
  --component-border-radius: var(--border-radius);
  
  padding: var(--component-padding);
  border-radius: var(--component-border-radius);
  transition: all var(--transition-normal);
}

.card {
  @extend .component;
  background: var(--color-surface);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
}
```

## Enhanced PDF Generation

### Modern PDF Generator Class
```javascript
class ModernPDFGenerator {
  constructor(i18nManager) {
    this.i18n = i18nManager;
    this.isGenerating = false;
  }
  
  async generateCV() {
    if (this.isGenerating) return;
    
    this.isGenerating = true;
    this.showLoadingState();
    
    try {
      // Load libraries dynamically if not available
      await this.ensureLibrariesLoaded();
      
      // Prepare content for PDF
      const pdfContainer = this.preparePDFContent();
      
      // Generate PDF
      const pdf = await this.createPDF(pdfContainer);
      
      // Save file with localized name
      const filename = this.getPDFFilename();
      pdf.save(filename);
      
      this.showSuccess();
    } catch (error) {
      console.error('PDF Generation failed:', error);
      this.showError();
    } finally {
      this.hideLoadingState();
      this.isGenerating = false;
    }
  }
  
  async ensureLibrariesLoaded() {
    const libraries = [
      {
        name: 'html2canvas',
        url: 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
        fallback: 'https://unpkg.com/html2canvas@1.4.1/dist/html2canvas.min.js'
      },
      {
        name: 'jsPDF',
        url: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
        fallback: 'https://unpkg.com/jspdf@2.5.1/dist/jspdf.umd.min.js'
      }
    ];
    
    await Promise.all(libraries.map(lib => this.loadLibrary(lib)));
  }
  
  preparePDFContent() {
    const originalContent = document.querySelector('.app-container');
    const pdfContainer = originalContent.cloneNode(true);
    
    // Apply PDF-specific styles
    pdfContainer.classList.add('pdf-mode');
    
    // Remove interactive elements
    pdfContainer.querySelectorAll('.language-switcher, .pdf-button').forEach(el => {
      el.style.display = 'none';
    });
    
    // Optimize for print
    this.optimizeForPrint(pdfContainer);
    
    return pdfContainer;
  }
  
  getPDFFilename() {
    const lang = this.i18n.currentLanguage;
    const name = this.i18n.translate('name');
    const title = this.i18n.translate('title');
    return `${name}_${title}_CV_${lang.toUpperCase()}.pdf`;
  }
}
```

## Responsive Design Strategy

### Mobile-First Approach
```css
/* Base styles for mobile */
.header {
  padding: var(--space-sm);
  text-align: center;
}

.header h1 {
  font-size: var(--font-size-large);
  margin-bottom: var(--space-xs);
}

/* Tablet styles */
@media (min-width: 768px) {
  .header {
    padding: var(--space-md);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .header h1 {
    font-size: var(--font-size-xl);
  }
}

/* Desktop styles */
@media (min-width: 1024px) {
  .header {
    padding: var(--space-lg);
  }
  
  .container {
    max-width: var(--container-max-width);
    margin: 0 auto;
  }
}
```

### Touch-Friendly Interactions
```css
.interactive-element {
  min-height: 44px; /* iOS recommended touch target */
  min-width: 44px;
  padding: var(--space-sm);
  cursor: pointer;
  user-select: none;
  
  /* Touch feedback */
  -webkit-tap-highlight-color: rgba(0, 0, 0, 0.1);
}

@media (hover: hover) {
  .interactive-element:hover {
    background-color: var(--color-surface);
  }
}

.interactive-element:active {
  transform: scale(0.98);
}
```

## Animation & Interaction Design

### Scroll-Based Animations
```javascript
class AnimationManager {
  constructor() {
    this.observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };
    
    this.setupIntersectionObserver();
  }
  
  setupIntersectionObserver() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
          
          // Stagger animations for child elements
          const children = entry.target.querySelectorAll('.animate-child');
          children.forEach((child, index) => {
            setTimeout(() => {
              child.classList.add('animate-in');
            }, index * 100);
          });
        }
      });
    }, this.observerOptions);
    
    // Observe all animatable elements
    document.querySelectorAll('.animate-on-scroll').forEach(el => {
      observer.observe(el);
    });
  }
}
```

### CSS Animations
```css
.animate-on-scroll {
  opacity: 0;
  transform: translateY(30px);
  transition: all var(--transition-slow);
}

.animate-on-scroll.animate-in {
  opacity: 1;
  transform: translateY(0);
}

.animate-child {
  opacity: 0;
  transform: translateX(-20px);
  transition: all var(--transition-normal);
}

.animate-child.animate-in {
  opacity: 1;
  transform: translateX(0);
}

/* Loading animations */
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.loading {
  animation: pulse 1.5s ease-in-out infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.spinner {
  animation: spin 1s linear infinite;
}
```

## State Management

### Application State Manager
```javascript
class AppStateManager {
  constructor() {
    this.state = {
      currentLanguage: 'en',
      theme: 'light',
      isLoading: false,
      userPreferences: this.loadPreferences()
    };
    
    this.subscribers = [];
  }
  
  subscribe(callback) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(sub => sub !== callback);
    };
  }
  
  setState(newState) {
    this.state = { ...this.state, ...newState };
    this.savePreferences();
    this.notifySubscribers();
  }
  
  notifySubscribers() {
    this.subscribers.forEach(callback => callback(this.state));
  }
  
  loadPreferences() {
    try {
      return JSON.parse(localStorage.getItem('cv-preferences')) || {};
    } catch {
      return {};
    }
  }
  
  savePreferences() {
    const preferences = {
      language: this.state.currentLanguage,
      theme: this.state.theme
    };
    localStorage.setItem('cv-preferences', JSON.stringify(preferences));
  }
}
```

## Testing Strategy

### Component Testing
```javascript
// Example component test
class ComponentTester {
  static testHeaderComponent() {
    const header = document.createElement('header-component');
    document.body.appendChild(header);
    
    // Test rendering
    assert(header.shadowRoot.querySelector('h1'), 'Header should render h1');
    assert(header.shadowRoot.querySelector('h2'), 'Header should render h2');
    
    // Test language switching
    document.dispatchEvent(new CustomEvent('language-changed', {
      detail: { language: 'ru' }
    }));
    
    // Verify translation update
    setTimeout(() => {
      const title = header.shadowRoot.querySelector('h1').textContent;
      assert(title.includes('Игорь'), 'Should update to Russian name');
    }, 100);
    
    document.body.removeChild(header);
  }
}
```

### Integration Testing
```javascript
class IntegrationTester {
  static async testPDFGeneration() {
    const pdfGenerator = new ModernPDFGenerator(window.i18nManager);
    
    // Mock PDF libraries
    window.html2canvas = () => Promise.resolve(mockCanvas);
    window.jsPDF = class { save() {} };
    
    try {
      await pdfGenerator.generateCV();
      console.log('✅ PDF generation test passed');
    } catch (error) {
      console.error('❌ PDF generation test failed:', error);
    }
  }
  
  static testLanguageSwitching() {
    const switcher = document.querySelector('language-switcher');
    
    // Test initial state
    assert(document.documentElement.lang === 'en', 'Should start with English');
    
    // Test language switch
    switcher.switchLanguage('ru');
    
    setTimeout(() => {
      assert(document.documentElement.lang === 'ru', 'Should switch to Russian');
      assert(localStorage.getItem('preferred-language') === 'ru', 'Should save preference');
    }, 100);
  }
}
```

## Performance Optimization

### Lazy Loading Strategy
```javascript
class LazyLoader {
  static setupImageLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          imageObserver.unobserve(img);
        }
      });
    });
    
    images.forEach(img => imageObserver.observe(img));
  }
  
  static async loadComponentDynamically(componentName) {
    try {
      const { default: Component } = await import(`./components/${componentName}/${componentName}.js`);
      customElements.define(componentName, Component);
    } catch (error) {
      console.error(`Failed to load component ${componentName}:`, error);
    }
  }
}
```

### Resource Optimization
```javascript
class ResourceOptimizer {
  static preloadCriticalResources() {
    const criticalResources = [
      '/src/styles/main.css',
      '/src/locales/en.json',
      '/assets/images/ava1.jpg'
    ];
    
    criticalResources.forEach(resource => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = resource;
      link.as = resource.endsWith('.css') ? 'style' : 
                 resource.endsWith('.json') ? 'fetch' : 'image';
      document.head.appendChild(link);
    });
  }
  
  static setupServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then(registration => {
          console.log('Service Worker registered:', registration);
        })
        .catch(error => {
          console.log('Service Worker registration failed:', error);
        });
    }
  }
}
```

## Accessibility Implementation

### ARIA Labels and Semantic HTML
```html
<header role="banner" class="header">
  <div class="header-content">
    <h1 data-i18n="name" id="main-heading">Igor Shingelevich</h1>
    <h2 data-i18n="title" aria-describedby="main-heading">QA Automation Engineer</h2>
  </div>
  <nav role="navigation" aria-label="Language selection">
    <language-switcher></language-switcher>
  </nav>
</header>

<main role="main" class="main-content">
  <section class="profile-section" aria-labelledby="profile-heading">
    <h3 id="profile-heading" class="sr-only">Profile Information</h3>
    <!-- Profile content -->
  </section>
</main>
```

### Keyboard Navigation
```javascript
class AccessibilityManager {
  constructor() {
    this.setupKeyboardNavigation();
    this.setupFocusManagement();
  }
  
  setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        document.body.classList.add('keyboard-navigation');
      }
    });
    
    document.addEventListener('mousedown', () => {
      document.body.classList.remove('keyboard-navigation');
    });
  }
  
  setupFocusManagement() {
    // Trap focus in modals
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
      modal.addEventListener('keydown', this.trapFocus);
    });
  }
  
  trapFocus(e) {
    if (e.key !== 'Tab') return;
    
    const focusableElements = this.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    if (e.shiftKey && document.activeElement === firstElement) {
      lastElement.focus();
      e.preventDefault();
    } else if (!e.shiftKey && document.activeElement === lastElement) {
      firstElement.focus();
      e.preventDefault();
    }
  }
}
```

## Implementation Roadmap

### Phase 1: Foundation Setup
- Create new branch "Implementation of Modern HTML"
- Set up modern file structure
- Implement CSS custom properties and design system
- Create base component architecture

### Phase 2: Core Components
- Implement Header component with language switcher
- Create Profile section component
- Build Skills showcase component
- Develop Experience timeline component

### Phase 3: Internationalization
- Implement i18n manager
- Create translation files
- Add language detection and switching
- Test multilingual functionality

### Phase 4: Enhanced Features
- Modernize PDF generation
- Add animations and interactions
- Implement responsive design improvements
- Add accessibility features

### Phase 5: Performance & Testing
- Optimize loading performance
- Add lazy loading for images
- Implement component testing
- Cross-browser compatibility testing

### Phase 6: Final Polish
- Code review and optimization
- Documentation updates
- User acceptance testing
- Deployment preparation

This design document provides a comprehensive roadmap for modernizing the CV website while maintaining all existing functionality and improving user experience through contemporary web development practices.