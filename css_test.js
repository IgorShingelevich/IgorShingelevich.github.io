/**
 * Автоматизированное тестирование CSS с использованием Puppeteer
 * Этот скрипт выполняет тестирование CSS-стилей на основе плана оптимизации
 */

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

// Создаем директорию для скриншотов, если она не существует
const screenshotDir = path.join(__dirname, 'test_screenshots');
if (!fs.existsSync(screenshotDir)) {
  fs.mkdirSync(screenshotDir);
}

// Функция для создания имени файла скриншота с временной меткой
function getScreenshotName(prefix) {
  const date = new Date();
  const timestamp = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}_${date.getHours().toString().padStart(2, '0')}-${date.getMinutes().toString().padStart(2, '0')}`;
  return path.join(screenshotDir, `${prefix}_${timestamp}.png`);
}

// Основная функция тестирования
async function runCssTests() {
  console.log('Запуск автоматизированного тестирования CSS...');
  
  const browser = await puppeteer.launch({
    headless: false, // Установите true для запуска в фоновом режиме
    args: ['--window-size=1920,1080']
  });
  
  const page = await browser.newPage();
  
  try {
    // 1. Тестирование базовой структуры CSS
    await testBasicStructure(page);
    
    // 2. Тестирование основных стилевых компонентов
    await testStyleComponents(page);
    
    // 3. Тестирование производительности
    await testPerformance(page);
    
    // 4. Тестирование кросс-браузерной совместимости
    await testCrossBrowserCompatibility(page);
    
    // 5. Тестирование мобильной версии
    await testMobileVersion(page);
    
    // 6. Тестирование генерации PDF
    await testPdfGeneration(page);
    
    console.log('Тестирование успешно завершено!');
  } catch (error) {
    console.error('Ошибка при тестировании:', error);
  } finally {
    await browser.close();
  }
}

// Тестирование базовой структуры CSS
async function testBasicStructure(page) {
  console.log('Тестирование базовой структуры CSS...');
  
  // Навигация на страницу
  await page.goto('file://' + path.join(__dirname, 'index.html'), { waitUntil: 'networkidle0' });
  
  // Создание скриншота базовой структуры
  await page.screenshot({ path: getScreenshotName('basic_structure'), fullPage: true });
  
  // Проверка наличия основных элементов
  const elementsExist = await page.evaluate(() => {
    const header = document.querySelector('header');
    const panels = document.querySelectorAll('.panel');
    const footer = document.querySelector('footer');
    
    return {
      hasHeader: !!header,
      panelsCount: panels.length,
      hasFooter: !!footer
    };
  });
  
  console.log('Результаты проверки базовой структуры:', elementsExist);
}

// Тестирование основных стилевых компонентов
async function testStyleComponents(page) {
  console.log('Тестирование основных стилевых компонентов...');
  
  // Проверка стилей заголовка
  await page.screenshot({ path: getScreenshotName('header_styles'), clip: { x: 0, y: 0, width: 1920, height: 200 } });
  
  // Проверка стилей панелей
  const panelStyles = await page.evaluate(() => {
    const panels = document.querySelectorAll('.panel');
    const styles = [];
    
    panels.forEach((panel, index) => {
      const computedStyle = window.getComputedStyle(panel);
      styles.push({
        index,
        backgroundColor: computedStyle.backgroundColor,
        borderRadius: computedStyle.borderRadius,
        padding: computedStyle.padding
      });
    });
    
    return styles;
  });
  
  console.log('Стили панелей:', panelStyles);
  
  // Проверка интерактивных элементов (если есть)
  const buttons = await page.$$('button, .btn, a.button');
  if (buttons.length > 0) {
    await buttons[0].hover();
    await page.screenshot({ path: getScreenshotName('button_hover') });
  }
}

// Тестирование производительности
async function testPerformance(page) {
  console.log('Тестирование производительности CSS...');
  
  // Измерение времени загрузки страницы
  const performanceMetrics = await page.evaluate(() => {
    const perfData = window.performance.timing;
    const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
    const domReadyTime = perfData.domComplete - perfData.domLoading;
    
    return {
      pageLoadTime,
      domReadyTime
    };
  });
  
  console.log('Метрики производительности:', performanceMetrics);
  
  // Проверка размера CSS-файла
  const cssSize = fs.statSync(path.join(__dirname, 'style.css')).size;
  console.log(`Размер CSS-файла: ${(cssSize / 1024).toFixed(2)} KB`);
}

// Тестирование кросс-браузерной совместимости (эмуляция различных браузеров)
async function testCrossBrowserCompatibility(page) {
  console.log('Тестирование кросс-браузерной совместимости...');
  
  // Эмуляция различных устройств
  const devices = [
    { name: 'Desktop Chrome', userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36' },
    { name: 'Desktop Firefox', userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:89.0) Gecko/20100101 Firefox/89.0' },
    { name: 'Desktop Safari', userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.1.1 Safari/605.1.15' }
  ];
  
  for (const device of devices) {
    console.log(`Тестирование для ${device.name}...`);
    await page.setUserAgent(device.userAgent);
    await page.reload({ waitUntil: 'networkidle0' });
    await page.screenshot({ path: getScreenshotName(`browser_${device.name.replace(/\s+/g, '_').toLowerCase()}`), fullPage: true });
  }
}

// Тестирование мобильной версии
async function testMobileVersion(page) {
  console.log('Тестирование мобильной версии...');
  
  // Эмуляция мобильных устройств
  const mobileDevices = [
    { name: 'iPhone X', width: 375, height: 812, deviceScaleFactor: 3, isMobile: true },
    { name: 'Pixel 2', width: 411, height: 731, deviceScaleFactor: 2.6, isMobile: true },
    { name: 'iPad', width: 768, height: 1024, deviceScaleFactor: 2, isMobile: true }
  ];
  
  for (const device of mobileDevices) {
    console.log(`Тестирование для ${device.name}...`);
    await page.setViewport({
      width: device.width,
      height: device.height,
      deviceScaleFactor: device.deviceScaleFactor,
      isMobile: device.isMobile
    });
    
    await page.reload({ waitUntil: 'networkidle0' });
    await page.screenshot({ path: getScreenshotName(`mobile_${device.name.replace(/\s+/g, '_').toLowerCase()}`), fullPage: true });
    
    // Проверка медиа-запросов
    const mediaQueryActive = await page.evaluate((deviceWidth) => {
      // Проверяем, применяются ли стили для мобильных устройств
      const isMobileStyleActive = window.matchMedia(`(max-width: ${deviceWidth}px)`).matches;
      return { isMobileStyleActive };
    }, device.width);
    
    console.log(`Медиа-запросы для ${device.name}:`, mediaQueryActive);
  }
}

// Тестирование генерации PDF
async function testPdfGeneration(page) {
  console.log('Тестирование генерации PDF...');
  
  // Эмуляция печатного режима
  await page.emulateMediaType('print');
  await page.screenshot({ path: getScreenshotName('print_mode'), fullPage: true });
  
  // Генерация PDF
  await page.pdf({ path: path.join(screenshotDir, 'test_document.pdf'), format: 'A4' });
  
  // Возвращаем обычный режим отображения
  await page.emulateMediaType('screen');
  
  console.log('PDF успешно сгенерирован');
}

// Запуск тестирования
runCssTests().catch(console.error);