// Функция для динамической генерации PDF
function generatePDF() {
    console.log('Начинаем генерацию тестового PDF...');
    
    // Проверяем загрузку библиотек - исправленная проверка
    const jsPDFAvailable = (typeof jsPDF !== 'undefined') || (typeof window.jspdf !== 'undefined' && window.jspdf.jsPDF);
    const html2canvasAvailable = typeof html2canvas !== 'undefined';
    
    if (!jsPDFAvailable || !html2canvasAvailable) {
        console.error('Библиотеки не загружены!', {
            jsPDF: jsPDFAvailable ? 'доступна' : 'недоступна',
            html2canvas: html2canvasAvailable ? 'доступна' : 'недоступна'
        });
        const currentLang = document.documentElement.lang;
        const errorMessage = currentLang === 'ru' 
            ? 'Библиотеки PDF не загружены. Обновите страницу.'
            : 'PDF libraries not loaded. Please refresh the page.';
        alert(errorMessage);
        return;
    }
    
    showLoadingIndicator();
    
    // Создаем тестовый контент
    const currentLang = document.documentElement.lang;
    const testContent = `
        <div style="padding: 20px; font-family: Arial, sans-serif; color: black; background: white;">
            <h1 style="color: #333; text-align: center;">${getDocumentTitle()}</h1>
            <h2 style="color: #666; text-align: center;">${getDocumentSubtitle()}</h2>
            <hr style="margin: 20px 0;">
            <p style="font-size: 18pt; font-weight: bold; color: red; text-align: center;">
                ЕСТЬ
            </p>
            <p>Тестовый PDF создан: ${new Date().toLocaleString()}</p>
        </div>
    `;
    
    // Создаем видимый контейнер
    const container = document.createElement('div');
    container.id = 'pdf-test-container';
    container.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 210mm;
        background: white;
        padding: 20mm;
        font-size: 12pt;
        z-index: 9998;
        box-shadow: 0 0 10px rgba(0,0,0,0.3);
        border: 1px solid #ccc;
    `;
    container.innerHTML = testContent;
    document.body.appendChild(container);
    
    // Генерируем PDF
    html2canvas(container, {
        scale: 2,
        useCORS: false,
        allowTaint: false,
        backgroundColor: '#ffffff',
        logging: true
    }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        
        // Проверяем, как доступен jsPDF - исправленная логика
        let pdf;
        if (typeof jsPDF !== 'undefined') {
            // Прямой доступ к jsPDF
            if (jsPDF.jsPDF) {
                pdf = new jsPDF.jsPDF('p', 'mm', 'a4');
            } else {
                pdf = new jsPDF('p', 'mm', 'a4');
            }
        } else if (typeof window.jspdf !== 'undefined' && window.jspdf.jsPDF) {
            // Доступ через window.jspdf.jsPDF
            pdf = new window.jspdf.jsPDF('p', 'mm', 'a4');
        } else {
            throw new Error('jsPDF не загружен');
        }
        
        const imgWidth = 210;
        const pageHeight = 295;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;
        let position = 0;
        
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
        
        while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }
        
        pdf.save(getPDFFilename());
        document.body.removeChild(container);
        hideLoadingIndicator();
        
        const currentLang = document.documentElement.lang;
        const successMessage = currentLang === 'ru' 
            ? 'Тестовый PDF создан успешно!'
            : 'Test PDF created successfully!';
        alert(successMessage);
    }).catch(error => {
        console.error('Ошибка генерации PDF:', error);
        document.body.removeChild(container);
        hideLoadingIndicator();
        alert('Ошибка при генерации PDF: ' + error.message);
    });
}

// Функция для генерации полного PDF
function generateFullPDF() {
    console.log('Начинаем генерацию полного PDF...');
    
    // Проверяем загрузку библиотек - исправленная проверка
    const jsPDFAvailable = (typeof jsPDF !== 'undefined') || (typeof window.jspdf !== 'undefined' && window.jspdf.jsPDF);
    const html2canvasAvailable = typeof html2canvas !== 'undefined';
    
    if (!jsPDFAvailable || !html2canvasAvailable) {
        console.error('Библиотеки не загружены!');
        const currentLang = document.documentElement.lang;
        const errorMessage = currentLang === 'ru' 
            ? 'Библиотеки PDF не загружены. Обновите страницу.'
            : 'PDF libraries not loaded. Please refresh the page.';
        alert(errorMessage);
        return;
    }
    
    showLoadingIndicator();
    
    // Получаем основной контент
    const mainContent = document.querySelector('main');
    if (!mainContent) {
        hideLoadingIndicator();
        alert('Ошибка: основной контент не найден');
        return;
    }
    
    // Создаем контейнер для PDF
    const container = document.createElement('div');
    container.id = 'pdf-full-container';
    container.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 210mm;
        background: white;
        padding: 20mm;
        font-size: 12pt;
        font-family: Arial, sans-serif;
        z-index: 9998;
        box-shadow: 0 0 10px rgba(0,0,0,0.3);
        border: 1px solid #ccc;
    `;
    
    // Создаем заголовок
    const header = document.createElement('div');
    header.innerHTML = `
        <div style="text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px;">
            <h1 style="margin: 0; color: #333; font-size: 24pt; font-weight: bold;">${getDocumentTitle()}</h1>
            <h2 style="margin: 10px 0 0 0; color: #666; font-size: 16pt;">${getDocumentSubtitle()}</h2>
        </div>
    `;
    container.appendChild(header);
    
    // Клонируем и стилизуем контент
    const clonedContent = mainContent.cloneNode(true);
    applyPDFStyles(clonedContent);
    container.appendChild(clonedContent);
    
    document.body.appendChild(container);
    
    // Генерируем PDF
    setTimeout(() => {
        html2canvas(container, {
            scale: 2,
            useCORS: false,
            allowTaint: false,
            backgroundColor: '#ffffff',
            logging: true
        }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            
            // Проверяем, как доступен jsPDF - исправленная логика
            let pdf;
            if (typeof jsPDF !== 'undefined') {
                // Прямой доступ к jsPDF
                if (jsPDF.jsPDF) {
                    pdf = new jsPDF.jsPDF('p', 'mm', 'a4');
                } else {
                    pdf = new jsPDF('p', 'mm', 'a4');
                }
            } else if (typeof window.jspdf !== 'undefined' && window.jspdf.jsPDF) {
                // Доступ через window.jspdf.jsPDF
                pdf = new window.jspdf.jsPDF('p', 'mm', 'a4');
            } else {
                throw new Error('jsPDF не загружен');
            }
            
            const imgWidth = 210;
            const pageHeight = 295;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            let heightLeft = imgHeight;
            let position = 0;
            
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
            
            while (heightLeft >= 0) {
                position = heightLeft - imgHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
                heightLeft -= pageHeight;
            }
            
            pdf.save(getPDFFilename());
            document.body.removeChild(container);
            hideLoadingIndicator();
            
            const currentLang = document.documentElement.lang;
            const successMessage = currentLang === 'ru' 
                ? 'PDF успешно создан и скачан!'
                : 'PDF successfully created and downloaded!';
            alert(successMessage);
        }).catch(error => {
            console.error('Ошибка генерации PDF:', error);
            document.body.removeChild(container);
            hideLoadingIndicator();
            alert('Ошибка при генерации PDF: ' + error.message);
        });
    }, 1000);
}

// Функция для применения стилей для PDF
function applyPDFStyles(element) {
    console.log('Применяем стили для PDF...');
    
    // Удаляем ненужные элементы
    const elementsToRemove = element.querySelectorAll('.language-switch, .social-links, .downloads');
    elementsToRemove.forEach(el => {
        if (el.parentNode) {
            el.parentNode.removeChild(el);
        }
    });
    
    // Заменяем изображения на текст
    const images = element.querySelectorAll('img');
    images.forEach(img => {
        const imgText = document.createElement('span');
        imgText.textContent = `[${img.alt || 'Image'}]`;
        imgText.style.cssText = `
            display: inline-block;
            padding: 5px;
            border: 1px solid #ccc;
            background-color: #f9f9f9;
            margin: 5px;
            font-size: 10pt;
            color: #666;
        `;
        if (img.parentNode) {
            img.parentNode.replaceChild(imgText, img);
        }
    });
    
    // Применяем базовые стили
    element.style.cssText = `
        font-family: Arial, sans-serif;
        color: black;
        background: white;
        padding: 0;
        margin: 0;
        display: block;
        width: 100%;
        box-sizing: border-box;
    `;
    
    // Стили для контейнеров
    const containers = element.querySelectorAll('.container, .left-panel, .right-panel');
    containers.forEach(container => {
        container.style.cssText = `
            display: block;
            width: 100%;
            background: white;
            border: 1px solid #ddd;
            margin-bottom: 20px;
            padding: 20px;
            box-sizing: border-box;
        `;
    });
    
    // Стили для текста
    const textElements = element.querySelectorAll('h1, h2, h3, h4, p, li, a');
    textElements.forEach(el => {
        el.style.color = 'black';
        el.style.fontFamily = 'Arial, sans-serif';
    });
    
    console.log('Стили применены');
}

// Функция для получения заголовка документа
function getDocumentTitle() {
    const currentLang = document.documentElement.lang;
    return currentLang === 'ru' ? 'Игорь Шингелевич' : 'Igor Shingelevich';
}

// Функция для получения подзаголовка документа
function getDocumentSubtitle() {
    const currentLang = document.documentElement.lang;
    return currentLang === 'ru' ? 'QA Automation Engineer' : 'QA Automation Engineer';
}

// Функция для получения имени файла PDF
function getPDFFilename() {
    const currentLang = document.documentElement.lang;
    const timestamp = new Date().toISOString().slice(0, 10);
    return currentLang === 'ru' 
        ? `Igor_Shingelevich_CV_${timestamp}.pdf`
        : `Igor_Shingelevich_CV_${timestamp}.pdf`;
}

// Функция для показа индикатора загрузки
function showLoadingIndicator() {
    // Создаем индикатор загрузки
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'loading-indicator';
    loadingDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: rgba(0, 0, 0, 0.8);
        color: white;
        padding: 20px;
        border-radius: 10px;
        z-index: 10000;
        font-family: Arial, sans-serif;
        font-size: 16px;
    `;
    loadingDiv.innerHTML = `
        <div style="text-align: center;">
            <div style="margin-bottom: 10px;">🔄</div>
            <div>${document.documentElement.lang === 'ru' ? 'Генерация PDF...' : 'Generating PDF...'}</div>
        </div>
    `;
    document.body.appendChild(loadingDiv);
}

// Функция для скрытия индикатора загрузки
function hideLoadingIndicator() {
    const loadingDiv = document.getElementById('loading-indicator');
    if (loadingDiv) {
        document.body.removeChild(loadingDiv);
    }
}

// Функция для проверки загрузки библиотек при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    console.log('Проверяем загрузку библиотек PDF...');
    
    // Проверяем загрузку библиотек через небольшую задержку
    setTimeout(() => {
        // Проверяем jsPDF - исправленная проверка
        const jsPDFAvailable = (typeof jsPDF !== 'undefined') || (typeof window.jspdf !== 'undefined' && window.jspdf.jsPDF);
        
        if (jsPDFAvailable) {
            console.log('✅ jsPDF загружена успешно');
        } else {
            console.warn('⚠️ jsPDF не загружена');
        }
        
        if (typeof html2canvas !== 'undefined') {
            console.log('✅ html2canvas загружена успешно');
        } else {
            console.warn('⚠️ html2canvas не загружена');
        }
    }, 1000);
});
