/**
 * Modern I18n Manager for CV Website
 * Handles language switching and translation with modern JavaScript patterns
 */
class I18nManager {
  constructor() {
    this.currentLanguage = this.detectInitialLanguage();
    this.translations = {};
    this.observers = [];
    this.isLoading = false;
  }

  /**
   * Detect initial language from localStorage or browser preference
   */
  detectInitialLanguage() {
    const saved = localStorage.getItem('cv-language');
    if (saved && ['en', 'ru'].includes(saved)) {
      return saved;
    }
    
    const browserLang = navigator.language || navigator.userLanguage;
    return browserLang.startsWith('ru') ? 'ru' : 'en';
  }

  /**
   * Subscribe to language change events
   */
  subscribe(callback) {
    this.observers.push(callback);
    return () => {
      this.observers = this.observers.filter(sub => sub !== callback);
    };
  }

  /**
   * Notify all subscribers of language change
   */
  notifyObservers() {
    this.observers.forEach(callback => {
      try {
        callback(this.currentLanguage, this.translations[this.currentLanguage]);
      } catch (error) {
        console.error('Error in i18n observer:', error);
      }
    });
  }

  /**
   * Load translations for a specific language
   */
  async loadTranslations(lang) {
    if (this.translations[lang]) {
      return this.translations[lang];
    }

    try {
      const response = await fetch(`./src/locales/${lang}.json`);
      if (!response.ok) {
        throw new Error(`Failed to load translations for ${lang}: ${response.status}`);
      }
      
      this.translations[lang] = await response.json();
      console.log(`✅ Loaded translations for ${lang}`);
      return this.translations[lang];
    } catch (error) {
      console.error(`❌ Failed to load translations for ${lang}:`, error);
      
      // Fallback to English if Russian fails
      if (lang === 'ru') {
        console.log('🔄 Falling back to English translations');
        return this.loadTranslations('en');
      }
      
      throw error;
    }
  }

  /**
   * Get translation for a key with dot notation support
   */
  translate(key, lang = this.currentLanguage) {
    const translations = this.translations[lang];
    if (!translations) {
      console.warn(`No translations loaded for language: ${lang}`);
      return key;
    }

    // Support dot notation like 'skills.uiTestingTools'
    const keys = key.split('.');
    let value = translations;
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        console.warn(`Translation key not found: ${key} for language: ${lang}`);
        return key;
      }
    }
    
    return value;
  }

  /**
   * Set new language and update DOM
   */
  async setLanguage(lang) {
    if (!['en', 'ru'].includes(lang)) {
      console.error(`Unsupported language: ${lang}`);
      return;
    }

    if (this.isLoading) {
      console.log('Language change already in progress');
      return;
    }

    this.isLoading = true;
    
    try {
      // Load translations if not cached
      await this.loadTranslations(lang);
      
      // Update current language
      const previousLang = this.currentLanguage;
      this.currentLanguage = lang;
      
      // Save to localStorage
      localStorage.setItem('cv-language', lang);
      
      // Update document language
      document.documentElement.lang = lang;
      
      // Update DOM
      this.updateDOM();
      
      // Notify observers
      this.notifyObservers();
      
      // Dispatch custom event
      document.dispatchEvent(new CustomEvent('languageChanged', {
        detail: { 
          language: lang, 
          previousLanguage: previousLang,
          translations: this.translations[lang]
        }
      }));
      
      console.log(`🌐 Language changed to: ${lang}`);
      
    } catch (error) {
      console.error('Failed to change language:', error);
      // Revert language on error
      this.currentLanguage = previousLang;
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Update all DOM elements with data-i18n attributes
   */
  updateDOM() {
    const elements = document.querySelectorAll('[data-i18n]');
    
    elements.forEach(element => {
      const key = element.getAttribute('data-i18n');
      const translated = this.translate(key);
      
      // Handle different content types
      if (element.tagName === 'INPUT' && element.type === 'button') {
        element.value = translated;
      } else if (element.tagName === 'INPUT' && element.hasAttribute('placeholder')) {
        element.placeholder = translated;
      } else {
        element.textContent = translated;
      }
    });

    // Update title
    const title = this.translate('name') + ' - ' + this.translate('title');
    document.title = title;
  }

  /**
   * Initialize i18n system
   */
  async init() {
    try {
      // Load initial language translations
      await this.loadTranslations(this.currentLanguage);
      
      // Load the other language in background for faster switching
      const otherLang = this.currentLanguage === 'en' ? 'ru' : 'en';
      this.loadTranslations(otherLang).catch(console.warn);
      
      // Set document language
      document.documentElement.lang = this.currentLanguage;
      
      // Initial DOM update
      this.updateDOM();
      
      console.log(`🚀 I18n initialized with language: ${this.currentLanguage}`);
      
      return this.currentLanguage;
    } catch (error) {
      console.error('Failed to initialize i18n:', error);
      throw error;
    }
  }

  /**
   * Get available languages
   */
  getAvailableLanguages() {
    return [
      { code: 'en', name: 'English', native: 'English' },
      { code: 'ru', name: 'Russian', native: 'Русский' }
    ];
  }

  /**
   * Get current language info
   */
  getCurrentLanguageInfo() {
    const languages = this.getAvailableLanguages();
    return languages.find(lang => lang.code === this.currentLanguage);
  }

  /**
   * Toggle between available languages
   */
  async toggleLanguage() {
    const newLang = this.currentLanguage === 'en' ? 'ru' : 'en';
    await this.setLanguage(newLang);
  }

  /**
   * Check if translations are loaded for a language
   */
  isLanguageLoaded(lang) {
    return Boolean(this.translations[lang]);
  }

  /**
   * Get all loaded translations
   */
  getAllTranslations() {
    return { ...this.translations };
  }
}

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = I18nManager;
}

// Global export for browser
if (typeof window !== 'undefined') {
  window.I18nManager = I18nManager;
}