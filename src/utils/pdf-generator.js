/**
 * Modern PDF Generator
 * Enhanced PDF generation with improved error handling and i18n support
 */

class ModernPDFGenerator {
  constructor(i18nManager) {
    this.i18n = i18nManager;
    this.isGenerating = false;
    this.loadingIndicator = null;
    
    // Configuration
    this.config = {
      scale: 2,
      format: 'a4',
      orientation: 'portrait',
      margin: 20, // mm
      quality: 0.95,
      timeout: 30000 // 30 seconds
    };
  }

  /**
   * Generate test PDF with sample content
   */
  async generateTestPDF() {
    if (this.isGenerating) {
      console.log('PDF generation already in progress');
      return;
    }

    this.isGenerating = true;
    
    try {
      this.showLoadingState();
      
      // Ensure libraries are loaded
      await this.ensureLibrariesLoaded();
      
      // Create test content
      const testContainer = this.createTestContent();
      document.body.appendChild(testContainer);
      
      // Generate PDF
      const pdf = await this.createPDF(testContainer, 'test');
      
      // Save with localized filename
      const filename = this.getTestPDFFilename();
      pdf.save(filename);
      
      // Clean up
      document.body.removeChild(testContainer);
      
      this.showNotification(this.i18n.translate('pdf.success'), 'success');
      
    } catch (error) {
      console.error('Test PDF generation failed:', error);
      this.showNotification(this.i18n.translate('pdf.error'), 'error');
    } finally {
      this.hideLoadingState();
      this.isGenerating = false;
    }
  }

  /**
   * Generate full CV PDF
   */
  async generateFullPDF() {
    if (this.isGenerating) {
      console.log('PDF generation already in progress');
      return;
    }

    this.isGenerating = true;
    
    try {
      this.showLoadingState();
      
      // Ensure libraries are loaded
      await this.ensureLibrariesLoaded();
      
      // Prepare content for PDF
      const pdfContainer = this.prepareFullContent();
      document.body.appendChild(pdfContainer);
      
      // Wait for content to render
      await this.waitForImages(pdfContainer);
      
      // Generate PDF
      const pdf = await this.createPDF(pdfContainer, 'full');
      
      // Save with localized filename
      const filename = this.getFullPDFFilename();
      pdf.save(filename);
      
      // Clean up
      document.body.removeChild(pdfContainer);
      
      this.showNotification(this.i18n.translate('pdf.success'), 'success');
      
    } catch (error) {
      console.error('Full PDF generation failed:', error);
      this.showNotification(this.i18n.translate('pdf.error'), 'error');
    } finally {
      this.hideLoadingState();
      this.isGenerating = false;
    }
  }

  /**
   * Ensure PDF libraries are loaded
   */
  async ensureLibrariesLoaded() {
    const libraries = [
      {
        name: 'html2canvas',
        check: () => typeof html2canvas !== 'undefined',
        url: 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
        fallback: 'https://unpkg.com/html2canvas@1.4.1/dist/html2canvas.min.js'
      },
      {
        name: 'jsPDF',
        check: () => typeof jsPDF !== 'undefined' || (typeof window.jspdf !== 'undefined' && window.jspdf.jsPDF),
        url: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
        fallback: 'https://unpkg.com/jspdf@2.5.1/dist/jspdf.umd.min.js'
      }
    ];

    for (const lib of libraries) {
      if (!lib.check()) {
        console.log(`Loading ${lib.name}...`);
        await this.loadLibrary(lib);
      }
    }
  }

  /**
   * Load a library with fallback support
   */
  async loadLibrary(lib) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = lib.url;
      script.async = true;
      
      script.onload = () => {
        console.log(`✅ ${lib.name} loaded successfully`);
        resolve();
      };
      
      script.onerror = () => {
        console.warn(`❌ Failed to load ${lib.name} from ${lib.url}, trying fallback...`);
        
        const fallbackScript = document.createElement('script');
        fallbackScript.src = lib.fallback;
        fallbackScript.async = true;
        
        fallbackScript.onload = () => {
          console.log(`✅ ${lib.name} loaded from fallback`);
          resolve();
        };
        
        fallbackScript.onerror = () => {
          console.error(`❌ Failed to load ${lib.name} from fallback`);
          reject(new Error(`Failed to load ${lib.name}`));
        };
        
        document.head.appendChild(fallbackScript);
      };
      
      document.head.appendChild(script);
    });
  }

  /**
   * Create test content for PDF
   */
  createTestContent() {
    const container = document.createElement('div');
    container.id = 'pdf-test-container';
    container.style.cssText = `
      position: fixed;
      top: -9999px;
      left: -9999px;
      width: 210mm;
      min-height: 297mm;
      background: white;
      padding: 20mm;
      font-family: 'Montserrat', Arial, sans-serif;
      font-size: 12pt;
      color: #2d2d2d;
      box-sizing: border-box;
    `;
    
    const currentLang = this.i18n.currentLanguage;
    const name = this.i18n.translate('name');
    const title = this.i18n.translate('title');
    
    container.innerHTML = `
      <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #1e6674; padding-bottom: 20px;">
        <h1 style="margin: 0; color: #1e6674; font-size: 24pt; font-weight: bold;">${name}</h1>
        <h2 style="margin: 10px 0 0 0; color: #666; font-size: 16pt; font-style: italic;">${title}</h2>
      </div>
      
      <div style="text-align: center; margin: 40px 0;">
        <div style="width: 80px; height: 80px; border-radius: 50%; background: linear-gradient(135deg, #1e6674, #2d2d2d); margin: 0 auto 20px; display: flex; align-items: center; justify-content: center; color: white; font-size: 24pt; font-weight: bold;">
          ${name.charAt(0)}
        </div>
        <p style="font-size: 18pt; font-weight: bold; color: #1e6674; margin: 20px 0;">
          ✓ ${currentLang === 'ru' ? 'ТЕСТ ПРОЙДЕН' : 'TEST PASSED'}
        </p>
        <p style="margin: 10px 0; color: #666;">
          ${currentLang === 'ru' ? 'Тестовый PDF создан:' : 'Test PDF generated:'} ${new Date().toLocaleString(currentLang === 'ru' ? 'ru-RU' : 'en-US')}
        </p>
      </div>
      
      <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 4px solid #1e6674;">
        <h3 style="margin: 0 0 10px 0; color: #1e6674;">
          ${currentLang === 'ru' ? 'Информация о системе:' : 'System Information:'}
        </h3>
        <ul style="margin: 0; padding-left: 20px; color: #666;">
          <li>${currentLang === 'ru' ? 'Язык' : 'Language'}: ${currentLang.toUpperCase()}</li>
          <li>${currentLang === 'ru' ? 'Формат' : 'Format'}: A4 (210×297mm)</li>
          <li>${currentLang === 'ru' ? 'Качество' : 'Quality'}: ${this.config.quality * 100}%</li>
          <li>${currentLang === 'ru' ? 'Разрешение' : 'Scale'}: ${this.config.scale}x</li>
        </ul>
      </div>
    `;
    
    return container;
  }

  /**
   * Prepare full content for PDF
   */
  prepareFullContent() {
    const originalContent = document.getElementById('app-root');
    if (!originalContent) {
      throw new Error('Main content not found');
    }
    
    const container = document.createElement('div');
    container.id = 'pdf-full-container';
    container.style.cssText = `
      position: fixed;
      top: -9999px;
      left: -9999px;
      width: 210mm;
      background: white;
      font-family: 'Montserrat', Arial, sans-serif;
      font-size: 12pt;
      color: #2d2d2d;
      box-sizing: border-box;
    `;
    
    // Clone and optimize content
    const clonedContent = originalContent.cloneNode(true);
    this.optimizeContentForPDF(clonedContent);
    container.appendChild(clonedContent);
    
    return container;
  }

  /**
   * Optimize content for PDF generation
   */
  optimizeContentForPDF(content) {
    // Remove interactive elements
    const elementsToRemove = content.querySelectorAll(
      '.language-switcher, .pdf-button, button, [onclick], .loading-indicator'
    );
    elementsToRemove.forEach(el => el.remove());
    
    // Apply PDF-specific styles
    content.style.cssText = `
      display: block !important;
      position: static !important;
      width: 100% !important;
      max-width: none !important;
      margin: 0 !important;
      padding: 20mm !important;
      background: white !important;
      color: #2d2d2d !important;
      font-family: 'Montserrat', Arial, sans-serif !important;
      font-size: 12pt !important;
      line-height: 1.4 !important;
    `;
    
    // Optimize layout for PDF
    const gridElements = content.querySelectorAll('.app-container');
    gridElements.forEach(el => {
      el.style.cssText = `
        display: block !important;
        grid-template-areas: none !important;
        grid-template-columns: none !important;
        max-width: none !important;
        box-shadow: none !important;
      `;
    });
    
    // Ensure images are properly sized
    const images = content.querySelectorAll('img');
    images.forEach(img => {
      if (img.src.includes('ava1.jpg')) {
        img.style.cssText = `
          width: 150px !important;
          height: 150px !important;
          object-fit: cover !important;
          border-radius: 50% !important;
          margin: 0 auto 20px !important;
          display: block !important;
        `;
      } else {
        img.style.cssText = `
          max-width: 40px !important;
          max-height: 40px !important;
          object-fit: contain !important;
        `;
      }
    });
    
    // Remove animations and transitions
    const animatedElements = content.querySelectorAll('*');
    animatedElements.forEach(el => {
      el.style.transition = 'none !important';
      el.style.animation = 'none !important';
      el.style.transform = 'none !important';
      el.classList.remove('animate-on-scroll', 'animate-in');
    });
    
    // Optimize text for readability
    const textElements = content.querySelectorAll('p, li, span, div');
    textElements.forEach(el => {
      if (el.style) {
        el.style.textAlign = el.style.textAlign === 'justify' ? 'left' : el.style.textAlign;
      }
    });
  }

  /**
   * Wait for images to load
   */
  async waitForImages(container) {
    const images = container.querySelectorAll('img');
    const imagePromises = Array.from(images).map(img => {
      return new Promise((resolve) => {
        if (img.complete) {
          resolve();
        } else {
          img.onload = resolve;
          img.onerror = resolve; // Continue even if image fails to load
        }
      });
    });
    
    await Promise.all(imagePromises);
    
    // Additional wait for fonts
    if (document.fonts) {
      await document.fonts.ready;
    }
    
    // Small delay to ensure everything is rendered
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  /**
   * Create PDF from container
   */
  async createPDF(container, type = 'full') {
    try {
      // Generate canvas with high quality
      const canvas = await html2canvas(container, {
        scale: this.config.scale,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        imageTimeout: 15000,
        removeContainer: false,
        foreignObjectRendering: false,
        width: container.offsetWidth,
        height: container.offsetHeight
      });
      
      // Create PDF
      const imgData = canvas.toDataURL('image/png', this.config.quality);
      
      // Initialize jsPDF
      let PDF;
      if (typeof jsPDF !== 'undefined') {
        PDF = jsPDF.jsPDF ? jsPDF.jsPDF : jsPDF;
      } else if (typeof window.jspdf !== 'undefined' && window.jspdf.jsPDF) {
        PDF = window.jspdf.jsPDF;
      } else {
        throw new Error('jsPDF not available');
      }
      
      const pdf = new PDF({
        orientation: this.config.orientation,
        unit: 'mm',
        format: this.config.format
      });
      
      // Calculate dimensions
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const margin = this.config.margin;
      const contentWidth = pdfWidth - (margin * 2);
      const contentHeight = pdfHeight - (margin * 2);
      
      const imgWidth = contentWidth;
      const imgHeight = (canvas.height * contentWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = margin;
      
      // Add first page
      pdf.addImage(imgData, 'PNG', margin, position, imgWidth, Math.min(imgHeight, contentHeight));
      heightLeft -= contentHeight;
      
      // Add additional pages if needed
      while (heightLeft > 0) {
        position = margin - (imgHeight - heightLeft);
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', margin, position, imgWidth, imgHeight);
        heightLeft -= contentHeight;
      }
      
      return pdf;
      
    } catch (error) {
      console.error('PDF creation failed:', error);
      throw error;
    }
  }

  /**
   * Get test PDF filename
   */
  getTestPDFFilename() {
    const name = this.i18n.translate('name').replace(/\s+/g, '_');
    const lang = this.i18n.currentLanguage.toUpperCase();
    const timestamp = new Date().toISOString().slice(0, 10);
    return `${name}_Test_CV_${lang}_${timestamp}.pdf`;
  }

  /**
   * Get full PDF filename
   */
  getFullPDFFilename() {
    const name = this.i18n.translate('name').replace(/\s+/g, '_');
    const title = this.i18n.translate('title').replace(/\s+/g, '_');
    const lang = this.i18n.currentLanguage.toUpperCase();
    return `${name}_${title}_CV_${lang}.pdf`;
  }

  /**
   * Show loading state
   */
  showLoadingState() {
    // Update PDF buttons to loading state
    const pdfButtons = document.querySelectorAll('.pdf-button');
    pdfButtons.forEach(button => {
      button.classList.add('loading');
      button.disabled = true;
    });
    
    this.showNotification(this.i18n.translate('pdf.generating'), 'info');
  }

  /**
   * Hide loading state
   */
  hideLoadingState() {
    // Remove loading state from PDF buttons
    const pdfButtons = document.querySelectorAll('.pdf-button');
    pdfButtons.forEach(button => {
      button.classList.remove('loading');
      button.disabled = false;
    });
  }

  /**
   * Show notification
   */
  showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 1rem 1.5rem;
      border-radius: 8px;
      color: white;
      font-weight: 500;
      z-index: 10000;
      animation: slideIn 0.3s ease;
    `;
    
    // Set background color based on type
    switch (type) {
      case 'success':
        notification.style.background = '#28a745';
        break;
      case 'error':
        notification.style.background = '#dc3545';
        break;
      default:
        notification.style.background = '#1e6674';
    }
    
    document.body.appendChild(notification);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
      if (notification.parentNode) {
        notification.remove();
      }
    }, 3000);
  }

  /**
   * Update language
   */
  updateLanguage(language) {
    // Language is updated through the i18n manager reference
    console.log(`PDF Generator language updated to: ${language}`);
  }
}

// Make ModernPDFGenerator available globally for GitHub Pages compatibility
if (typeof window !== 'undefined') {
  window.ModernPDFGenerator = ModernPDFGenerator;
}

// Export for module systems (if supported)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ModernPDFGenerator;
}