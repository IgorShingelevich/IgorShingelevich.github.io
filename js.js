// Функция для динамической генерации PDF
function generatePDF() {
    console.log('Начинаем генерацию PDF...');
    
    // Проверяем, загружена ли библиотека
    if (typeof html2pdf === 'undefined') {
        console.error('html2pdf.js не загружена!');
        const currentLang = document.documentElement.lang;
        const errorMessage = currentLang === 'ru' 
            ? 'Библиотека PDF не загружена. Обновите страницу и попробуйте снова.'
            : 'PDF library not loaded. Please refresh the page and try again.';
        alert(errorMessage);
        return;
    }
    
    // Показываем индикатор загрузки
    showLoadingIndicator();
    
    // Создаем тестовый контент с реальной информацией
    const currentLang = document.documentElement.lang;
    const testContent = `
        <div style="padding: 20px; font-family: Arial, sans-serif; color: black; background: white;">
            <h1 style="color: #333; text-align: center; margin-bottom: 10px;">${getDocumentTitle()}</h1>
            <h2 style="color: #666; text-align: center; margin-bottom: 20px;">${getDocumentSubtitle()}</h2>
            <hr style="margin: 20px 0; border: 1px solid #ddd;">
            
            <h3 style="color: #333; margin-top: 20px;">Тестовый PDF - Проверка функциональности</h3>
            <p style="margin-bottom: 10px; line-height: 1.4;">
                ${currentLang === 'ru' 
                    ? 'Это тестовый PDF для проверки работы генератора. Если вы видите этот текст, значит генерация PDF работает корректно.'
                    : 'This is a test PDF to verify the generator functionality. If you can see this text, the PDF generation is working correctly.'
                }
            </p>
            
            <p style="font-size: 18pt; font-weight: bold; color: red; text-align: center; margin: 20px 0;">
                ЕСТЬ
            </p>
            
            <h4 style="color: #333; margin-top: 15px;">Основные технологии:</h4>
            <ul style="margin-left: 20px; margin-bottom: 15px;">
                <li>Java 17</li>
                <li>JUnit 5</li>
                <li>Selenium</li>
                <li>RestAssured/WebClient</li>
                <li>Allure Reports</li>
            </ul>
            
            <h4 style="color: #333; margin-top: 15px;">Опыт работы:</h4>
            <p style="margin-bottom: 10px; line-height: 1.4;">
                ${currentLang === 'ru' 
                    ? 'Более 3+ лет опыта в области тестирования и обеспечения качества, включая WEB UI и API тестирование.'
                    : 'More than 3+ years of experience in testing and quality assurance, including WEB UI and API testing.'
                }
            </p>
            
            <div style="margin-top: 20px; padding: 10px; background-color: #f9f9f9; border: 1px solid #ddd;">
                <p style="margin: 0; font-size: 12px; color: #666;">
                    ${currentLang === 'ru' 
                        ? 'Тестовый PDF создан: ' + new Date().toLocaleString('ru-RU')
                        : 'Test PDF created: ' + new Date().toLocaleString('en-US')
                    }
                </p>
            </div>
        </div>
    `;
    
    // Создаем видимый контейнер для PDF
    const pdfContainer = document.createElement('div');
    pdfContainer.id = 'pdf-container';
    pdfContainer.style.position = 'fixed';
    pdfContainer.style.top = '0';
    pdfContainer.style.left = '0';
    pdfContainer.style.width = '210mm';
    pdfContainer.style.height = 'auto';
    pdfContainer.style.backgroundColor = 'white';
    pdfContainer.style.padding = '20mm';
    pdfContainer.style.fontSize = '12pt';
    pdfContainer.style.lineHeight = '1.4';
    pdfContainer.style.zIndex = '9998';
    pdfContainer.style.boxShadow = '0 0 10px rgba(0,0,0,0.3)';
    pdfContainer.style.border = '1px solid #ccc';
    pdfContainer.innerHTML = testContent;
    
    document.body.appendChild(pdfContainer);
    
    console.log('Тестовый контейнер создан:', pdfContainer);
    console.log('Содержимое контейнера:', pdfContainer.innerHTML);
    
    // Генерируем PDF с простым контентом
    html2pdf()
        .from(pdfContainer)
        .set({
            margin: [15, 15, 15, 15],
            filename: getPDFFilename(),
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { 
                scale: 2,
                useCORS: false,
                allowTaint: false,
                backgroundColor: '#ffffff',
                logging: true,
                foreignObjectRendering: false
            },
            jsPDF: { 
                unit: 'mm', 
                format: 'a4', 
                orientation: 'portrait' 
            }
        })
        .save()
        .then(() => {
            console.log('Тестовый PDF успешно сгенерирован!');
            document.body.removeChild(pdfContainer);
            hideLoadingIndicator();
            
            // Если тестовый PDF работает, показываем сообщение об успехе
            const currentLang = document.documentElement.lang;
            const successMessage = currentLang === 'ru' 
                ? 'Тестовый PDF создан успешно! Теперь можно генерировать полный PDF.'
                : 'Test PDF created successfully! Now you can generate the full PDF.';
            alert(successMessage);
        })
        .catch(error => {
            console.error('Ошибка при генерации тестового PDF:', error);
            document.body.removeChild(pdfContainer);
            hideLoadingIndicator();
            const currentLang = document.documentElement.lang;
            const errorMessage = currentLang === 'ru' 
                ? 'Ошибка при генерации PDF: ' + error.message
                : 'Error generating PDF: ' + error.message;
            alert(errorMessage);
        });
}

// Функция для генерации полного PDF с контентом страницы
function generateFullPDF() {
    console.log('Начинаем генерацию полного PDF...');
    
    // Проверяем, загружена ли библиотека
    if (typeof html2pdf === 'undefined') {
        console.error('html2pdf.js не загружена!');
        const currentLang = document.documentElement.lang;
        const errorMessage = currentLang === 'ru' 
            ? 'Библиотека PDF не загружена. Обновите страницу и попробуйте снова.'
            : 'PDF library not loaded. Please refresh the page and try again.';
        alert(errorMessage);
        return;
    }
    
    // Показываем индикатор загрузки
    showLoadingIndicator();
    
    // Получаем основной контент страницы
    const mainContent = document.querySelector('main');
    if (!mainContent) {
        console.error('Элемент main не найден!');
        hideLoadingIndicator();
        const currentLang = document.documentElement.lang;
        const errorMessage = currentLang === 'ru' 
            ? 'Ошибка: основной контент не найден'
            : 'Error: main content not found';
        alert(errorMessage);
        return;
    }
    
    console.log('Контент найден:', mainContent);
    
    // Создаем видимый контейнер для PDF
    const pdfContainer = document.createElement('div');
    pdfContainer.id = 'pdf-container';
    pdfContainer.style.position = 'fixed';
    pdfContainer.style.top = '0';
    pdfContainer.style.left = '0';
    pdfContainer.style.width = '210mm';
    pdfContainer.style.height = 'auto';
    pdfContainer.style.backgroundColor = 'white';
    pdfContainer.style.padding = '20mm';
    pdfContainer.style.fontSize = '12pt';
    pdfContainer.style.lineHeight = '1.4';
    pdfContainer.style.fontFamily = 'Arial, sans-serif';
    pdfContainer.style.zIndex = '9998';
    pdfContainer.style.boxShadow = '0 0 10px rgba(0,0,0,0.3)';
    pdfContainer.style.border = '1px solid #ccc';
    
    // Создаем заголовок документа
    const header = document.createElement('div');
    header.style.textAlign = 'center';
    header.style.marginBottom = '30px';
    header.style.borderBottom = '2px solid #333';
    header.style.paddingBottom = '20px';
    
    const title = document.createElement('h1');
    title.textContent = getDocumentTitle();
    title.style.margin = '0';
    title.style.color = '#333';
    title.style.fontSize = '24pt';
    title.style.fontWeight = 'bold';
    
    const subtitle = document.createElement('h2');
    subtitle.textContent = getDocumentSubtitle();
    subtitle.style.margin = '10px 0 0 0';
    subtitle.style.color = '#666';
    subtitle.style.fontSize = '16pt';
    subtitle.style.fontWeight = 'normal';
    
    header.appendChild(title);
    header.appendChild(subtitle);
    pdfContainer.appendChild(header);
    
    // Клонируем контент и применяем стили
    const clonedContent = mainContent.cloneNode(true);
    console.log('Контент клонирован:', clonedContent);
    
    // Применяем стили для PDF
    applyPDFStyles(clonedContent);
    
    // Добавляем контент в контейнер
    pdfContainer.appendChild(clonedContent);
    document.body.appendChild(pdfContainer);
    
    console.log('PDF контейнер создан:', pdfContainer);
    console.log('Содержимое контейнера:', pdfContainer.innerHTML);
    console.log('Размеры контейнера:', pdfContainer.offsetWidth, 'x', pdfContainer.offsetHeight);
    
    // Добавляем небольшую задержку для стабилизации DOM
    setTimeout(() => {
        console.log('Начинаем генерацию PDF...');
        
        // Проверяем, что контейнер все еще существует и содержит контент
        if (!pdfContainer || !pdfContainer.innerHTML.trim()) {
            console.error('Контейнер пустой или не существует!');
            document.body.removeChild(pdfContainer);
            hideLoadingIndicator();
            const currentLang = document.documentElement.lang;
            const errorMessage = currentLang === 'ru' 
                ? 'Ошибка: контейнер PDF пустой'
                : 'Error: PDF container is empty';
            alert(errorMessage);
            return;
        }
        
        console.log('Контейнер готов, содержимое:', pdfContainer.innerHTML.substring(0, 200) + '...');
        
        // Генерируем PDF
        html2pdf()
            .from(pdfContainer)
            .set({
                margin: [15, 15, 15, 15],
                filename: getPDFFilename(),
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { 
                    scale: 2,
                    useCORS: false,
                    allowTaint: false,
                    backgroundColor: '#ffffff',
                    logging: true,
                    foreignObjectRendering: false
                },
                jsPDF: { 
                    unit: 'mm', 
                    format: 'a4', 
                    orientation: 'portrait' 
                }
            })
            .save()
            .then(() => {
                console.log('Полный PDF успешно сгенерирован!');
                document.body.removeChild(pdfContainer);
                hideLoadingIndicator();
                
                const currentLang = document.documentElement.lang;
                const successMessage = currentLang === 'ru' 
                    ? 'PDF успешно создан и скачан!'
                    : 'PDF successfully created and downloaded!';
                alert(successMessage);
            })
            .catch(error => {
                console.error('Ошибка при генерации полного PDF:', error);
                document.body.removeChild(pdfContainer);
                hideLoadingIndicator();
                
                const currentLang = document.documentElement.lang;
                const errorMessage = currentLang === 'ru' 
                    ? 'Произошла ошибка при генерации PDF: ' + error.message
                    : 'Error generating PDF: ' + error.message;
                alert(errorMessage);
            });
    }, 1000); // Задержка 1 секунда
}

// Применяем стили для PDF
function applyPDFStyles(element) {
    console.log('Применяем стили для PDF...');
    
    // Убираем только элементы навигации и кнопки, но оставляем контент
    const elementsToRemove = element.querySelectorAll('.language-switch, .social-links, .downloads');
    console.log('Удаляем элементов навигации:', elementsToRemove.length);
    elementsToRemove.forEach(el => {
        if (el.parentNode) {
            el.parentNode.removeChild(el);
        }
    });
    
    // Временно заменяем изображения на текст для избежания CORS проблем
    const imagesToReplace = element.querySelectorAll('img');
    console.log('Заменяем изображений:', imagesToReplace.length);
    imagesToReplace.forEach(img => {
        const imgText = document.createElement('span');
        imgText.textContent = `[${img.alt || 'Image'}]`;
        imgText.style.display = 'inline-block';
        imgText.style.padding = '5px';
        imgText.style.border = '1px solid #ccc';
        imgText.style.backgroundColor = '#f9f9f9';
        imgText.style.margin = '5px';
        imgText.style.fontSize = '10pt';
        imgText.style.color = '#666';
        
        if (img.parentNode) {
            img.parentNode.replaceChild(imgText, img);
        }
    });
    
    // Применяем базовые стили к элементу
    element.style.fontFamily = 'Arial, sans-serif';
    element.style.color = 'black';
    element.style.backgroundColor = 'white';
    element.style.padding = '0';
    element.style.margin = '0';
    element.style.display = 'block';
    element.style.width = '100%';
    element.style.boxSizing = 'border-box';
    
    // Стили для контейнера
    const container = element.querySelector('.container');
    if (container) {
        container.style.display = 'block';
        container.style.width = '100%';
        container.style.flexDirection = 'column';
        container.style.gap = '20px';
        container.style.margin = '0';
        container.style.padding = '0';
    }
    
    // Стили для левой панели
    const leftPanel = element.querySelector('.left-panel');
    if (leftPanel) {
        leftPanel.style.background = 'white';
        leftPanel.style.border = '1px solid #ddd';
        leftPanel.style.marginBottom = '20px';
        leftPanel.style.padding = '20px';
        leftPanel.style.width = '100%';
        leftPanel.style.flex = 'none';
        leftPanel.style.boxSizing = 'border-box';
    }
    
    // Стили для правой панели
    const rightPanel = element.querySelector('.right-panel');
    if (rightPanel) {
        rightPanel.style.background = 'white';
        rightPanel.style.border = '1px solid #ddd';
        rightPanel.style.marginBottom = '20px';
        rightPanel.style.padding = '20px';
        rightPanel.style.width = '100%';
        rightPanel.style.flex = 'none';
        rightPanel.style.boxSizing = 'border-box';
    }
    
    // Стили для заголовков
    const headers = element.querySelectorAll('h1, h2, h3, h4');
    headers.forEach(header => {
        header.style.color = 'black';
        header.style.marginBottom = '10px';
        header.style.marginTop = '15px';
        header.style.fontWeight = 'bold';
        header.style.fontFamily = 'Arial, sans-serif';
    });
    
    // Стили для списков
    const lists = element.querySelectorAll('ul, ol');
    lists.forEach(list => {
        list.style.marginLeft = '20px';
        list.style.marginBottom = '10px';
        list.style.paddingLeft = '20px';
        list.style.listStyleType = 'disc';
        list.style.color = 'black';
    });
    
    // Стили для элементов списка
    const listItems = element.querySelectorAll('li');
    listItems.forEach(li => {
        li.style.color = 'black';
        li.style.marginBottom = '5px';
        li.style.lineHeight = '1.4';
    });
    
    // Стили для ссылок
    const links = element.querySelectorAll('a');
    links.forEach(link => {
        link.style.color = 'black';
        link.style.textDecoration = 'none';
    });
    
    // Стили для параграфов
    const paragraphs = element.querySelectorAll('p');
    paragraphs.forEach(p => {
        p.style.marginBottom = '10px';
        p.style.lineHeight = '1.4';
        p.style.color = 'black';
        p.style.fontFamily = 'Arial, sans-serif';
    });
    
    // Стили для секций
    const sections = element.querySelectorAll('section');
    sections.forEach(section => {
        section.style.marginBottom = '20px';
        section.style.pageBreakInside = 'avoid';
        section.style.border = '1px solid #eee';
        section.style.padding = '15px';
        section.style.backgroundColor = 'white';
    });
    
    // Стили для статей
    const articles = element.querySelectorAll('article');
    articles.forEach(article => {
        article.style.marginBottom = '15px';
        article.style.color = 'black';
    });
    
    // Стили для strong элементов
    const strongElements = element.querySelectorAll('strong');
    strongElements.forEach(strong => {
        strong.style.color = 'black';
        strong.style.fontWeight = 'bold';
    });
    
    // Стили для checkmark элементов
    const checkmarks = element.querySelectorAll('.checkmark');
    checkmarks.forEach(checkmark => {
        checkmark.style.color = 'black';
        checkmark.style.listStyleType = 'disc';
    });
    
    // Стили для about секции
    const aboutSection = element.querySelector('.about');
    if (aboutSection) {
        aboutSection.style.color = 'black';
        aboutSection.style.fontFamily = 'Arial, sans-serif';
    }
    
    // Стили для skills секций
    const skillsSections = element.querySelectorAll('.skills');
    skillsSections.forEach(skills => {
        skills.style.color = 'black';
        skills.style.backgroundColor = 'white';
    });
    
    // Стили для skills-list
    const skillsLists = element.querySelectorAll('.skills-list');
    skillsLists.forEach(skillsList => {
        skillsList.style.color = 'black';
        skillsList.style.fontFamily = 'Arial, sans-serif';
    });
    
    // Стили для section-title
    const sectionTitles = element.querySelectorAll('.section-title');
    sectionTitles.forEach(title => {
        title.style.color = 'black';
        title.style.fontWeight = 'bold';
        title.style.fontSize = '16pt';
    });
    
    console.log('Стили применены. Элементов в контейнере:', element.children.length);
    console.log('Содержимое после применения стилей:', element.innerHTML.substring(0, 500) + '...');
    
    // Проверяем, что контент не пустой
    if (!element.innerHTML.trim()) {
        console.error('ВНИМАНИЕ: Контент пустой после применения стилей!');
    } else {
        console.log('Контент не пустой, длина:', element.innerHTML.length);
    }
}

// Получаем имя файла в зависимости от языка
function getPDFFilename() {
    const currentLang = document.documentElement.lang;
    if (currentLang === 'ru') {
        return 'QA_Игорь_Шингелевич.pdf';
    } else {
        return 'QA_Igor_Shingelevich.pdf';
    }
}

// Получаем заголовок документа в зависимости от языка
function getDocumentTitle() {
    const currentLang = document.documentElement.lang;
    if (currentLang === 'ru') {
        return 'Игорь Шингелевич';
    } else {
        return 'Igor Shingelevich';
    }
}

// Получаем подзаголовок документа в зависимости от языка
function getDocumentSubtitle() {
    const currentLang = document.documentElement.lang;
    if (currentLang === 'ru') {
        return 'Инженер по автоматизации тестирования';
    } else {
        return 'QA Automation Engineer';
    }
}

// Показываем индикатор загрузки
function showLoadingIndicator() {
    const currentLang = document.documentElement.lang;
    const loadingText = currentLang === 'ru' ? 'Генерация PDF...' : 'Generating PDF...';
    
    // Создаем индикатор загрузки
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'pdf-loading';
    loadingDiv.innerHTML = `
        <div style="
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
        ">
            <div style="
                background: white;
                padding: 20px;
                border-radius: 10px;
                text-align: center;
            ">
                <div style="
                    width: 40px;
                    height: 40px;
                    border: 4px solid #f3f3f3;
                    border-top: 4px solid #3498db;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    margin: 0 auto 10px;
                "></div>
                <p>${loadingText}</p>
            </div>
        </div>
        <style>
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        </style>
    `;
    document.body.appendChild(loadingDiv);
}

// Скрываем индикатор загрузки
function hideLoadingIndicator() {
    const loadingDiv = document.getElementById('pdf-loading');
    if (loadingDiv) {
        document.body.removeChild(loadingDiv);
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    // Загружаем библиотеку html2pdf.js
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
    script.onload = function() {
        console.log('html2pdf.js загружена с CDN');
    };
    script.onerror = function() {
        console.error('Ошибка загрузки html2pdf.js с CDN, пробуем альтернативный источник...');
        // Альтернативный источник
        const altScript = document.createElement('script');
        altScript.src = 'https://unpkg.com/html2pdf.js@0.10.1/dist/html2pdf.bundle.min.js';
        altScript.onload = function() {
            console.log('html2pdf.js загружена с альтернативного источника');
        };
        altScript.onerror = function() {
            console.error('Ошибка загрузки html2pdf.js с альтернативного источника');
        };
        document.head.appendChild(altScript);
    };
    document.head.appendChild(script);
});
