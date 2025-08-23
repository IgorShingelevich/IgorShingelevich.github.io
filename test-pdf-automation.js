const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

test.describe('PDF Generation Tests', () => {
  let page;
  let context;
  
  // Configure download directory
  const downloadDir = path.join(__dirname, 'downloads');
  
  test.beforeAll(async ({ browser }) => {
    // Create downloads directory if it doesn't exist
    if (!fs.existsSync(downloadDir)) {
      fs.mkdirSync(downloadDir, { recursive: true });
    }
    
    // Clear existing files
    const files = fs.readdirSync(downloadDir);
    files.forEach(file => {
      fs.unlinkSync(path.join(downloadDir, file));
    });
    
    // Create browser context with download settings
    context = await browser.newContext({
      acceptDownloads: true,
      downloadsPath: downloadDir
    });
    
    page = await context.newPage();
    
    // Navigate to the local server
    await page.goto('http://localhost:8000/index.html');
    
    // Wait for the page to load completely
    await page.waitForLoadState('networkidle');
    
    // Wait for PDF libraries to load
    await page.waitForFunction(() => {
      return typeof window.jsPDF !== 'undefined' && typeof window.html2canvas !== 'undefined';
    }, { timeout: 10000 });
  });
  
  test.afterAll(async () => {
    await context?.close();
  });

  test('should load page and display PDF buttons', async () => {
    // Check if PDF buttons are visible
    const testPdfButton = page.locator('button:has-text("Test PDF")');
    const fullPdfButton = page.locator('button:has-text("Full PDF")');
    
    await expect(testPdfButton).toBeVisible();
    await expect(fullPdfButton).toBeVisible();
    
    console.log('✅ PDF buttons are visible on the page');
  });

  test('should generate Test PDF with content', async () => {
    console.log('🔍 Testing Test PDF generation...');
    
    // Clear console for clean logging
    await page.evaluate(() => console.clear());
    
    // Set up download promise before clicking
    const downloadPromise = page.waitForDownload({ timeout: 30000 });
    
    // Click the Test PDF button
    const testPdfButton = page.locator('button:has-text("Test PDF")');
    await testPdfButton.click();
    
    console.log('📥 Clicked Test PDF button');
    
    // Wait for loading indicator to appear and disappear
    await page.locator('#loading-indicator').waitFor({ state: 'visible', timeout: 5000 }).catch(() => {
      console.log('⚠️ Loading indicator not found');
    });
    
    // Wait for the download
    const download = await downloadPromise;
    const filename = download.suggestedFilename();
    const downloadPath = path.join(downloadDir, filename);
    
    console.log(`📄 PDF downloaded: ${filename}`);
    
    // Save the download
    await download.saveAs(downloadPath);
    
    // Verify file exists and has content
    expect(fs.existsSync(downloadPath)).toBeTruthy();
    const stats = fs.statSync(downloadPath);
    console.log(`📊 File size: ${stats.size} bytes`);
    
    // Check if file is not empty
    expect(stats.size).toBeGreaterThan(1000); // PDF should be larger than 1KB
    
    // Check for alert indicating success
    page.on('dialog', async dialog => {
      console.log(`🔔 Alert received: ${dialog.message()}`);
      expect(dialog.message()).toContain('создан успешно');
      await dialog.accept();
    });
    
    console.log('✅ Test PDF generation completed');
  });

  test('should generate Full PDF with content', async () => {
    console.log('🔍 Testing Full PDF generation...');
    
    // Clear console for clean logging
    await page.evaluate(() => console.clear());
    
    // Set up download promise before clicking
    const downloadPromise = page.waitForDownload({ timeout: 30000 });
    
    // Click the Full PDF button
    const fullPdfButton = page.locator('button:has-text("Full PDF")');
    await fullPdfButton.click();
    
    console.log('📥 Clicked Full PDF button');
    
    // Wait for loading indicator
    await page.locator('#loading-indicator').waitFor({ state: 'visible', timeout: 5000 }).catch(() => {
      console.log('⚠️ Loading indicator not found');
    });
    
    // Wait for the download
    const download = await downloadPromise;
    const filename = download.suggestedFilename();
    const downloadPath = path.join(downloadDir, filename);
    
    console.log(`📄 PDF downloaded: ${filename}`);
    
    // Save the download
    await download.saveAs(downloadPath);
    
    // Verify file exists and has content
    expect(fs.existsSync(downloadPath)).toBeTruthy();
    const stats = fs.statSync(downloadPath);
    console.log(`📊 File size: ${stats.size} bytes`);
    
    // Check if file is not empty
    expect(stats.size).toBeGreaterThan(2000); // Full PDF should be larger than 2KB
    
    console.log('✅ Full PDF generation completed');
  });

  test('should check browser console for errors', async () => {
    console.log('🔍 Checking browser console for errors...');
    
    const errors = [];
    const warnings = [];
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
        console.log(`❌ Console Error: ${msg.text()}`);
      } else if (msg.type() === 'warning') {
        warnings.push(msg.text());
        console.log(`⚠️ Console Warning: ${msg.text()}`);
      } else if (msg.type() === 'log') {
        console.log(`📝 Console Log: ${msg.text()}`);
      }
    });
    
    // Trigger both PDF generations to capture all potential errors
    await page.locator('button:has-text("Test PDF")').click();
    await page.waitForTimeout(3000);
    
    await page.locator('button:has-text("Full PDF")').click();
    await page.waitForTimeout(3000);
    
    // Report findings
    if (errors.length > 0) {
      console.log(`❌ Found ${errors.length} console errors:`);
      errors.forEach((error, index) => {
        console.log(`  ${index + 1}. ${error}`);
      });
    } else {
      console.log('✅ No console errors found');
    }
    
    if (warnings.length > 0) {
      console.log(`⚠️ Found ${warnings.length} console warnings:`);
      warnings.forEach((warning, index) => {
        console.log(`  ${index + 1}. ${warning}`);
      });
    }
  });

  test('should verify PDF container creation during generation', async () => {
    console.log('🔍 Testing PDF container creation...');
    
    // Monitor container creation
    let testContainerFound = false;
    let fullContainerFound = false;
    
    // Test PDF container monitoring
    await page.locator('button:has-text("Test PDF")').click();
    
    // Wait and check for test container
    try {
      await page.locator('#pdf-test-container').waitFor({ state: 'visible', timeout: 5000 });
      testContainerFound = true;
      console.log('✅ Test PDF container created and visible');
      
      // Wait for container to be removed
      await page.locator('#pdf-test-container').waitFor({ state: 'detached', timeout: 10000 });
      console.log('✅ Test PDF container removed after generation');
    } catch (error) {
      console.log('❌ Test PDF container not found or not visible');
    }
    
    await page.waitForTimeout(2000);
    
    // Full PDF container monitoring
    await page.locator('button:has-text("Full PDF")').click();
    
    try {
      await page.locator('#pdf-full-container').waitFor({ state: 'visible', timeout: 5000 });
      fullContainerFound = true;
      console.log('✅ Full PDF container created and visible');
      
      // Wait for container to be removed
      await page.locator('#pdf-full-container').waitFor({ state: 'detached', timeout: 10000 });
      console.log('✅ Full PDF container removed after generation');
    } catch (error) {
      console.log('❌ Full PDF container not found or not visible');
    }
    
    // At least one container should be created
    expect(testContainerFound || fullContainerFound).toBeTruthy();
  });
});

// Additional test for Russian version
test.describe('PDF Generation Tests - Russian Version', () => {
  let page;
  let context;
  
  const downloadDir = path.join(__dirname, 'downloads-ru');
  
  test.beforeAll(async ({ browser }) => {
    if (!fs.existsSync(downloadDir)) {
      fs.mkdirSync(downloadDir, { recursive: true });
    }
    
    context = await browser.newContext({
      acceptDownloads: true,
      downloadsPath: downloadDir
    });
    
    page = await context.newPage();
    
    // Navigate to Russian version
    await page.goto('http://localhost:8000/index_ru.html');
    await page.waitForLoadState('networkidle');
    
    await page.waitForFunction(() => {
      return typeof window.jsPDF !== 'undefined' && typeof window.html2canvas !== 'undefined';
    }, { timeout: 10000 });
  });
  
  test.afterAll(async () => {
    await context?.close();
  });

  test('should generate PDF from Russian version', async () => {
    console.log('🔍 Testing Russian version PDF generation...');
    
    const downloadPromise = page.waitForDownload({ timeout: 30000 });
    await page.locator('button:has-text("Тест PDF")').click();
    
    const download = await downloadPromise;
    const filename = download.suggestedFilename();
    const downloadPath = path.join(downloadDir, filename);
    
    await download.saveAs(downloadPath);
    
    const stats = fs.statSync(downloadPath);
    console.log(`📄 Russian PDF file size: ${stats.size} bytes`);
    
    expect(stats.size).toBeGreaterThan(1000);
    console.log('✅ Russian version PDF generation completed');
  });
});