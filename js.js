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
    let container = document.createElement('div');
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
    
    // Генерируем PDF с улучшенной обработкой разрывов страниц и изображений
    setTimeout(() => {
        // Сначала пытаемся создать canvas с настоящими изображениями
        html2canvas(container, {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            backgroundColor: '#ffffff',
            logging: true,
            foreignObjectRendering: false,
            imageTimeout: 15000
        }).then(canvas => {
            // Пытаемся экспортировать canvas с настоящими изображениями
            let imgData;
            let canvasToUse = canvas;
            
            try {
                imgData = canvas.toDataURL('image/png');
                console.log('✅ Canvas экспортирован успешно с настоящими изображениями');
                
                // Если успешно экспортировали с настоящими изображениями, продолжаем
                return Promise.resolve({ canvas: canvasToUse, imgData: imgData, usingFallback: false });
                
            } catch (corsError) {
                console.warn('⚠️ CORS ошибка при экспорте canvas с изображениями:', corsError.message);
                console.log('🔄 Пересоздаем PDF без изображений для избежания CORS...');
                
                // Только если экспорт не удался, создаем fallback
                const fallbackContainer = container.cloneNode(true);
                
                // Заменяем все изображения на текстовые плейсхолдеры
                const allImages = fallbackContainer.querySelectorAll('img');
                allImages.forEach(img => {
                    const isProfilePhoto = img.closest('.profile-img-wrapper') !== null;
                    const isSkillIcon = img.getAttribute('height') === '50' || img.closest('a') !== null;
                    
                    let replacement;
                    if (isProfilePhoto) {
                        // Аватарка - заменяем на стилизованный блок
                        replacement = document.createElement('div');
                        replacement.style.cssText = `
                            width: 60mm;
                            height: 60mm;
                            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                            border-radius: 50%;
                            margin: 0 auto 10mm auto;
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            color: white;
                            font-size: 18pt;
                            font-weight: bold;
                            border: 2px solid #ddd;
                        `;
                        replacement.textContent = 'IS';
                        console.log('🖼️ Заменили аватарку на стилизованный блок');
                    } else if (isSkillIcon) {
                        // Иконки навыков - заменяем на цветные бейджи
                        const iconName = img.getAttribute('alt') || 
                                      img.src.split('/').pop().split('.')[0] || 
                                      'Tool';
                        
                        replacement = document.createElement('span');
                        replacement.style.cssText = `
                            display: inline-block;
                            padding: 3px 8px;
                            margin: 2px;
                            background: linear-gradient(45deg, #4CAF50, #45a049);
                            color: white;
                            border-radius: 12px;
                            font-size: 8pt;
                            font-weight: bold;
                            text-align: center;
                            border: 1px solid #388e3c;
                        `;
                        replacement.textContent = iconName;
                        console.log(`🏷️ Заменили иконку ${iconName} на цветной бейдж`);
                    } else {
                        // Остальные изображения
                        replacement = document.createElement('span');
                        replacement.textContent = `[${img.alt || 'Image'}]`;
                        replacement.style.cssText = `
                            display: inline-block;
                            padding: 3px 6px;
                            border: 1px solid #ccc;
                            background-color: #f9f9f9;
                            margin: 2px;
                            font-size: 8pt;
                            color: #666;
                            border-radius: 3px;
                        `;
                    }
                    
                    if (img.parentNode) {
                        img.parentNode.replaceChild(replacement, img);
                    }
                });
                
                // Удаляем старый контейнер и добавляем новый
                document.body.removeChild(container);
                document.body.appendChild(fallbackContainer);
                
                // Пересоздаем canvas без изображений
                return html2canvas(fallbackContainer, {
                    scale: 2,
                    useCORS: false,
                    allowTaint: false,
                    backgroundColor: '#ffffff',
                    logging: true,
                    foreignObjectRendering: false
                }).then(fallbackCanvas => {
                    const fallbackImgData = fallbackCanvas.toDataURL('image/png');
                    console.log('✅ Fallback canvas создан успешно');
                    
                    // Обновляем ссылку на контейнер для последующей очистки
                    container = fallbackContainer;
                    return { canvas: fallbackCanvas, imgData: fallbackImgData, usingFallback: true };
                });
            }
        }).then(result => {
            const { canvas, imgData, usingFallback } = result;
            
            if (usingFallback) {
                console.log('📄 Создаем PDF с fallback изображениями');
            } else {
                console.log('📄 Создаем PDF с настоящими изображениями');
            }
            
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
            const pageHeight = 297;
            const margin = 10;
            const contentHeight = pageHeight - (margin * 2);
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            
            console.log('PDF размеры:', imgWidth, 'x', imgHeight, 'мм, страница:', contentHeight, 'мм');
            
            if (imgHeight <= contentHeight) {
                pdf.addImage(imgData, 'PNG', margin, margin, imgWidth, imgHeight);
            } else {
                // Content-aware intelligent page breaking
                console.log('Разбиваем на несколько страниц с анализом контента');
                
                // Анализируем структуру контента для определения естественных точек разрыва
                const breakPoints = analyzeContentBreakPoints(container, canvas, imgHeight);
                console.log('Найдены точки разрыва:', breakPoints.map(bp => `${bp.position.toFixed(1)}мм (${bp.reason})`));
                
                let yPosition = 0;
                let pageNumber = 1;
                
                while (yPosition < imgHeight) {
                    console.log(`Обрабатываем страницу ${pageNumber}`);
                    
                    if (pageNumber > 1) {
                        pdf.addPage();
                    }
                    
                    let currentPageHeight = contentHeight;
                    const remainingHeight = imgHeight - yPosition;
                    
                    // Если это не последняя страница, ищем оптимальную точку разрыва
                    if (remainingHeight > contentHeight) {
                        const idealBreakPoint = yPosition + contentHeight;
                        const optimalBreakPoint = findOptimalBreakPoint(breakPoints, idealBreakPoint, yPosition, contentHeight);
                        
                        currentPageHeight = optimalBreakPoint - yPosition;
                        console.log(`Оптимальная точка разрыва: ${optimalBreakPoint.toFixed(1)}мм (высота страницы: ${currentPageHeight.toFixed(1)}мм)`);
                    } else {
                        // Последняя страница
                        currentPageHeight = Math.min(contentHeight, remainingHeight);
                        console.log(`Последняя страница: ${currentPageHeight.toFixed(1)}мм`);
                    }
                    
                    const sourceY = (yPosition / imgHeight) * canvas.height;
                    const sourceHeight = (currentPageHeight / imgHeight) * canvas.height;
                    
                    console.log(`Страница ${pageNumber}: yPosition=${yPosition.toFixed(1)}мм, height=${currentPageHeight.toFixed(1)}мм`);
                    
                    const tempCanvas = document.createElement('canvas');
                    const tempCtx = tempCanvas.getContext('2d');
                    tempCanvas.width = canvas.width;
                    tempCanvas.height = sourceHeight;
                    
                    // Заливаем белым фоном
                    tempCtx.fillStyle = '#ffffff';
                    tempCtx.fillRect(0, 0, canvas.width, sourceHeight);
                    
                    tempCtx.drawImage(
                        canvas,
                        0, sourceY, canvas.width, sourceHeight,
                        0, 0, canvas.width, sourceHeight
                    );
                    
                    const pageImgData = tempCanvas.toDataURL('image/png');
                    pdf.addImage(pageImgData, 'PNG', margin, margin, imgWidth, currentPageHeight);
                    
                    yPosition += currentPageHeight;
                    pageNumber++;
                    
                    if (pageNumber > 10) {
                        console.warn('Прерываем генерацию: слишком много страниц');
                        break;
                    }
                }
                
                console.log(`PDF создан с ${pageNumber - 1} страницами`);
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
    }, 1500);
}

// Функция для анализа структуры контента и определения естественных точек разрыва
function analyzeContentBreakPoints(container, canvas, totalHeight) {
    const breakPoints = [];
    
    // Находим все важные элементы контента
    const importantElements = container.querySelectorAll(
        'h1, h2, h3, h4, .section-title, .company, .education-item, .responsibilities, hr, .profile-img-wrapper'
    );
    
    // Идентифицируем секции с иконками навыков
    const iconSections = {
        uiTools: null,
        apiTools: null, 
        functionalTools: null
    };
    
    // Находим параграфы, которые предшествуют иконкам
    const paragraphs = container.querySelectorAll('p');
    paragraphs.forEach(p => {
        const text = p.textContent.toLowerCase();
        if (text.includes('ui testing automation tools')) {
            iconSections.uiTools = p;
        } else if (text.includes('rest api testing automation tools')) {
            iconSections.apiTools = p;
        } else if (text.includes('functional testing tools')) {
            iconSections.functionalTools = p;
        }
    });
    
    importantElements.forEach(element => {
        const rect = element.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();
        
        // Вычисляем относительную позицию элемента в контейнере
        const relativeTop = rect.top - containerRect.top;
        const positionInMM = (relativeTop / containerRect.height) * totalHeight;
        
        let reason = 'неизвестно';
        let priority = 1; // 1 = низкий, 5 = высокий приоритет
        
        // Определяем тип элемента и его приоритет для разрыва
        if (element.classList.contains('section-title') || element.tagName === 'H4') {
            reason = 'заголовок секции';
            priority = 5; // Высокий приоритет - хорошее место для разрыва
        } else if (element.classList.contains('company')) {
            reason = 'начало компании';
            priority = 4; // Хорошее место для разрыва между работодателями
        } else if (element.classList.contains('education-item')) {
            reason = 'элемент образования';
            priority = 3;
        } else if (element.tagName === 'HR') {
            reason = 'разделитель';
            priority = 4; // Разделители - хорошие места для разрыва
        } else if (element.tagName === 'H3') {
            reason = 'заголовок работы';
            priority = 3;
        } else if (element.classList.contains('profile-img-wrapper')) {
            reason = 'изображение профиля';
            priority = 2;
        } else {
            reason = `элемент ${element.tagName.toLowerCase()}`;
            priority = 2;
        }
        
        breakPoints.push({
            element: element,
            position: positionInMM,
            reason: reason,
            priority: priority,
            tagName: element.tagName,
            className: element.className
        });
    });
    
    // Добавляем специальные точки разрыва ПЕРЕД секциями с иконками
    Object.values(iconSections).forEach(sectionStart => {
        if (sectionStart) {
            const rect = sectionStart.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();
            const relativeTop = rect.top - containerRect.top;
            const positionInMM = (relativeTop / containerRect.height) * totalHeight;
            
            breakPoints.push({
                element: sectionStart,
                position: positionInMM - 10, // Немного перед началом секции для лучшего разделения
                reason: 'перед секцией с иконками',
                priority: 4, // Высокий приоритет для группировки иконок
                tagName: 'ICON_SECTION_START',
                className: 'icon-section-break'
            });
        }
    });
    
    // Добавляем зоны "НЕ разрывать" для секций с иконками
    Object.values(iconSections).forEach(sectionStart => {
        if (sectionStart) {
            const rect = sectionStart.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();
            const relativeTop = rect.top - containerRect.top;
            const positionInMM = (relativeTop / containerRect.height) * totalHeight;
            
            // Создаем "запретную зону" для разрыва после заголовка секции иконок
            // Примерно 50мм после заголовка (чтобы покрыть всю секцию с иконками)
            for (let offset = 5; offset <= 45; offset += 10) {
                breakPoints.push({
                    element: sectionStart,
                    position: positionInMM + offset,
                    reason: 'внутри секции с иконками - НЕ разрывать',
                    priority: -1, // Отрицательный приоритет = запрет на разрыв
                    tagName: 'NO_BREAK_ZONE',
                    className: 'no-break-zone'
                });
            }
        }
    });
    
    // Добавляем дополнительные точки между большими блоками списков
    const listItems = container.querySelectorAll('.responsibilities li');
    listItems.forEach((li, index) => {
        // Добавляем точки разрыва между каждыми 3-4 элементами списка
        if (index > 0 && index % 3 === 0) {
            const rect = li.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();
            const relativeTop = rect.top - containerRect.top;
            const positionInMM = (relativeTop / containerRect.height) * totalHeight;
            
            breakPoints.push({
                element: li,
                position: positionInMM,
                reason: 'между элементами списка',
                priority: 2,
                tagName: 'LI',
                className: li.className
            });
        }
    });
    
    // Сортируем по позиции
    breakPoints.sort((a, b) => a.position - b.position);
    
    return breakPoints;
}

// Функция для поиска оптимальной точки разрыва страницы
function findOptimalBreakPoint(breakPoints, idealPosition, currentPosition, maxPageHeight) {
    const minPosition = currentPosition + maxPageHeight * 0.7; // Минимум 70% страницы
    const maxPosition = currentPosition + maxPageHeight * 1.1; // Максимум 110% страницы
    
    // Фильтруем точки разрыва в допустимом диапазоне, исключая запретные зоны
    const viableBreakPoints = breakPoints.filter(bp => 
        bp.position >= minPosition && 
        bp.position <= maxPosition &&
        bp.priority > 0 // Исключаем запретные зоны (отрицательный приоритет)
    );
    
    if (viableBreakPoints.length === 0) {
        // Если нет подходящих точек, проверяем запретные зоны
        const noBreakZones = breakPoints.filter(bp => 
            bp.position >= minPosition && 
            bp.position <= maxPosition &&
            bp.priority < 0
        );
        
        if (noBreakZones.length > 0) {
            console.log('Обнаружена запретная зона для разрыва (секция с иконками), принудительно переносим на следующую страницу');
            // Ищем точку ДО запретной зоны или ПОСЛЕ неё
            const beforeZone = breakPoints.filter(bp => 
                bp.position < minPosition && 
                bp.position >= currentPosition + maxPageHeight * 0.5 &&
                bp.priority > 0
            ).pop(); // Берем последнюю подходящую точку перед зоной
            
            if (beforeZone) {
                console.log(`Используем точку разрыва ПЕРЕД запретной зоной: ${beforeZone.position.toFixed(1)}мм (${beforeZone.reason})`);
                return beforeZone.position;
            }
            
            // Если нет точки перед зоной, ищем после
            const afterZone = breakPoints.find(bp => 
                bp.position > maxPosition &&
                bp.priority > 0
            );
            
            if (afterZone) {
                console.log(`Используем точку разрыва ПОСЛЕ запретной зоны: ${afterZone.position.toFixed(1)}мм (${afterZone.reason})`);
                return Math.min(afterZone.position, currentPosition + maxPageHeight * 0.9);
            }
        }
        
        // Если совсем нет подходящих точек, используем безопасную зону
        console.log('Нет подходящих точек разрыва, используем безопасную зону');
        return currentPosition + maxPageHeight - 30; // 30мм безопасная зона
    }
    
    // Сортируем по приоритету (убывание) и близости к идеальной позиции (возрастание)
    viableBreakPoints.sort((a, b) => {
        const priorityDiff = b.priority - a.priority;
        if (priorityDiff !== 0) return priorityDiff;
        
        // Если приоритеты равны, выбираем ближайший к идеальной позиции
        const distanceA = Math.abs(a.position - idealPosition);
        const distanceB = Math.abs(b.position - idealPosition);
        return distanceA - distanceB;
    });
    
    const optimalBreakPoint = viableBreakPoints[0];
    console.log(`Выбрана точка разрыва: ${optimalBreakPoint.position.toFixed(1)}мм (${optimalBreakPoint.reason}, приоритет: ${optimalBreakPoint.priority})`);
    
    return optimalBreakPoint.position;
}

// Функция для применения стилей для PDF с поддержкой изображений
function applyPDFStyles(element) {
    console.log('Применяем стили для PDF...');
    
    // Удаляем ненужные элементы
    const elementsToRemove = element.querySelectorAll('.language-switch, .social-links, .downloads');
    elementsToRemove.forEach(el => {
        if (el.parentNode) {
            el.parentNode.removeChild(el);
        }
    });
    
    // Обрабатываем изображения для PDF
    const images = element.querySelectorAll('img');
    images.forEach(img => {
        // Проверяем тип изображения
        const isProfilePhoto = img.closest('.profile-img-wrapper') !== null;
        const isSkillIcon = img.getAttribute('height') === '50' || img.closest('a') !== null;
        
        if (isProfilePhoto) {
            // Аватарка - сохраняем как изображение, но уменьшаем размер
            img.style.cssText = `
                width: 60mm;
                height: 60mm;
                object-fit: cover;
                border-radius: 50%;
                margin: 0 auto 10mm auto;
                display: block;
                border: 2px solid #ddd;
            `;
            console.log('Обрабатываем аватарку для PDF');
        } else if (isSkillIcon) {
            // Иконки навыков - сохраняем как маленькие изображения
            img.style.cssText = `
                width: 6mm;
                height: 6mm;
                object-fit: contain;
                margin: 1mm;
                display: inline-block;
                vertical-align: middle;
                border: 1px solid #eee;
                border-radius: 2px;
                padding: 1mm;
            `;
            
            // Добавляем подпись к иконке для ясности
            const iconName = img.getAttribute('alt') || 
                          img.src.split('/').pop().split('.')[0] || 
                          'Tool';
            
            // Создаем контейнер для иконки с подписью
            const iconContainer = document.createElement('span');
            iconContainer.style.cssText = `
                display: inline-block;
                text-align: center;
                margin: 2mm;
                vertical-align: top;
            `;
            
            const iconLabel = document.createElement('div');
            iconLabel.textContent = iconName;
            iconLabel.style.cssText = `
                font-size: 6pt;
                color: #666;
                margin-top: 1mm;
                line-height: 1;
                text-align: center;
            `;
            
            // Заменяем изображение на контейнер с иконкой и подписью
            if (img.parentNode) {
                iconContainer.appendChild(img.cloneNode());
                iconContainer.appendChild(iconLabel);
                img.parentNode.replaceChild(iconContainer, img);
            }
            
            console.log(`Обрабатываем иконку навыка: ${iconName}`);
        } else {
            // Остальные изображения заменяем на текст
            const imgText = document.createElement('span');
            imgText.textContent = `[${img.alt || 'Image'}]`;
            imgText.style.cssText = `
                display: inline-block;
                padding: 3px 6px;
                border: 1px solid #ccc;
                background-color: #f9f9f9;
                margin: 2px;
                font-size: 8pt;
                color: #666;
                border-radius: 3px;
            `;
            if (img.parentNode) {
                img.parentNode.replaceChild(imgText, img);
            }
        }
    });
    
    // Обрабатываем ссылки вокруг иконок навыков
    const skillLinks = element.querySelectorAll('a[rel="noopener noreferrer"]');
    skillLinks.forEach(link => {
        // Убираем ссылку, оставляем только содержимое
        if (link.parentNode && link.innerHTML.trim()) {
            const content = link.innerHTML;
            const span = document.createElement('span');
            span.innerHTML = content;
            span.style.cssText = 'display: inline-block;';
            link.parentNode.replaceChild(span, link);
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
        line-height: 1.4;
    `;
    
    // Стили для основного контейнера - сохраняем двухколоночную структуру
    const mainContainer = element.querySelector('.container');
    if (mainContainer) {
        mainContainer.style.cssText = `
            display: flex;
            flex-direction: row;
            width: 100%;
            background: white;
            padding: 0;
            margin: 0;
            box-sizing: border-box;
            gap: 20px;
            page-break-inside: avoid;
        `;
    }
    
    // Стили для левой панели
    const leftPanel = element.querySelector('.left-panel');
    if (leftPanel) {
        leftPanel.style.cssText = `
            flex: 0 0 35%;
            background: white;
            padding: 15px;
            margin: 0;
            box-sizing: border-box;
            border-right: 2px solid #eee;
        `;
    }
    
    // Стили для правой панели
    const rightPanel = element.querySelector('.right-panel');
    if (rightPanel) {
        rightPanel.style.cssText = `
            flex: 1;
            background: white;
            padding: 15px;
            margin: 0;
            box-sizing: border-box;
        `;
    }
    
    // Стили для полноширинной секции
    const fullWidthSection = element.querySelector('.full-width-section');
    if (fullWidthSection) {
        fullWidthSection.style.cssText = `
            width: 100%;
            background: white;
            padding: 20px;
            margin-top: 20px;
            box-sizing: border-box;
            border-top: 2px solid #eee;
        `;
    }
    
    // Стили для заголовков
    const headings = element.querySelectorAll('h1, h2, h3, h4');
    headings.forEach(heading => {
        const level = heading.tagName.toLowerCase();
        let fontSize, marginBottom, fontWeight;
        
        switch(level) {
            case 'h1':
                fontSize = '18pt';
                marginBottom = '10px';
                fontWeight = 'bold';
                break;
            case 'h2':
                fontSize = '14pt';
                marginBottom = '8px';
                fontWeight = 'bold';
                break;
            case 'h3':
                fontSize = '12pt';
                marginBottom = '6px';
                fontWeight = 'bold';
                break;
            case 'h4':
                fontSize = '11pt';
                marginBottom = '5px';
                fontWeight = 'bold';
                break;
        }
        
        heading.style.cssText = `
            color: black;
            font-family: Arial, sans-serif;
            font-size: ${fontSize};
            font-weight: ${fontWeight};
            margin: 0 0 ${marginBottom} 0;
            padding: 0;
            line-height: 1.2;
            page-break-after: avoid;
            page-break-inside: avoid;
        `;
    });
    
    // Стили для параграфов и списков
    const textElements = element.querySelectorAll('p, li');
    textElements.forEach(el => {
        el.style.cssText = `
            color: black;
            font-family: Arial, sans-serif;
            font-size: 10pt;
            line-height: 1.4;
            margin: 0 0 8px 0;
            padding: 0;
        `;
    });
    
    // Стили для списков
    const lists = element.querySelectorAll('ul, ol');
    lists.forEach(list => {
        list.style.cssText = `
            margin: 0 0 10px 0;
            padding-left: 20px;
            page-break-inside: avoid;
        `;
    });
    
    // Стили для разделителей
    const separators = element.querySelectorAll('hr');
    separators.forEach(hr => {
        hr.style.cssText = `
            border: none;
            border-top: 1px solid #ddd;
            margin: 10px 0;
            padding: 0;
        `;
    });
    
    // Стили для секций с поддержкой разрывов страниц
    const sections = element.querySelectorAll('section');
    sections.forEach(section => {
        section.style.cssText = `
            margin-bottom: 20px;
            padding: 0;
            page-break-inside: avoid;
        `;
    });
    
    // Добавляем стили для важных блоков контента
    const workItems = element.querySelectorAll('.company, .education-item');
    workItems.forEach(item => {
        item.style.cssText += ' page-break-inside: avoid; margin-bottom: 15px;';
    });
    
    // Добавляем больше CSS стилей для предотвращения разрывов
    const strongElements = element.querySelectorAll('strong');
    strongElements.forEach(strong => {
        strong.style.cssText += ' page-break-inside: avoid; page-break-after: avoid;';
    });
    
    // Специальные стили для элементов списков с текстом
    const listItems = element.querySelectorAll('li');
    listItems.forEach(li => {
        // Если элемент списка содержит strong + текст, делаем его неразрывным
        if (li.querySelector('strong') && li.textContent.length > 50) {
            li.style.cssText += ' page-break-inside: avoid; margin-bottom: 8px;';
        }
    });
    
    // Убеждаемся, что важные блоки работы не разрываются
    const responsibilityItems = element.querySelectorAll('.responsibilities li');
    responsibilityItems.forEach(item => {
        item.style.cssText += ' page-break-inside: avoid;';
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
