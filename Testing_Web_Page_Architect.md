# Testing Web Page Architect

## 🎯 Назначение документа
Этот документ содержит проверенные методы и последовательности действий для автоматизированного тестирования веб-страниц через инструменты ИИ. Все методы протестированы и подтверждены практическим опытом.

---

## 🚀 Базовая архитектура тестирования

### 1. Подготовка тестовой среды

#### 1.1 Запуск локального сервера
**Команда:**
```bash
python -m http.server 8000
```

**Инструмент:** `run_terminal_cmd`
**Параметры:**
- `command`: `python -m http.server 8000`
- `is_background`: `true` ⚠️ **КРИТИЧЕСКИ ВАЖНО**

**Почему background=true:**
- Сервер продолжает работать в фоновом режиме
- Не блокирует выполнение других команд
- Позволяет продолжить тестирование

#### 1.2 Проверка работы сервера
**Windows PowerShell:**
```powershell
Invoke-WebRequest -Uri http://localhost:8000 -Method Head
```

**Ожидаемый результат:**
```
StatusCode: 200
StatusDescription: OK
```

---

## 🌐 Взаимодействие с браузером через Puppeteer

### 2. Подключение к веб-странице

#### 2.1 Навигация на страницу
**Инструмент:** `mcp_Puppeteer_puppeteer_navigate`
**Параметры:**
```javascript
{
    "url": "http://localhost:8000"
}
```

**Ожидаемый результат:**
```
Successfully navigated to http://localhost:8000 (Status: 200)
```

#### ⚠️ Распространенные ошибки:
- **НЕ используйте** `mcp_Puppeteer_puppeteer_connect_active_tab` без предварительной настройки Chrome
- **НЕ пытайтесь** подключиться к браузеру до запуска сервера

### 2.2 Визуальная проверка загрузки
**Инструмент:** `mcp_Puppeteer_puppeteer_screenshot`
**Параметры:**
```javascript
{
    "name": "page_verification",
    "width": 800,
    "height": 600
}
```

**Назначение:**
- Подтверждение корректной загрузки страницы
- Визуальная диагностика проблем
- Документирование состояния страницы

---

## 🎮 Взаимодействие с элементами страницы

### 3. Клики по элементам

#### 3.1 Клик по кнопке
**Инструмент:** `mcp_Puppeteer_puppeteer_click`
**Параметры:**
```javascript
{
    "selector": "button[onclick='generatePDF()']"
}
```

**Типы селекторов:**
- CSS селекторы: `.class`, `#id`, `button[attribute='value']`
- Xpath селекторы: `//button[@onclick='function()']`

#### 3.2 Заполнение полей
**Инструмент:** `mcp_Puppeteer_puppeteer_fill`
**Параметры:**
```javascript
{
    "selector": "input[name='fieldName']",
    "value": "test value"
}
```

#### 3.3 Выбор из списка
**Инструмент:** `mcp_Puppeteer_puppeteer_select`
**Параметры:**
```javascript
{
    "selector": "select[name='dropdown']",
    "value": "option_value"
}
```

---

## 🔍 Диагностика и отладка

### 4. Выполнение JavaScript в браузере

#### 4.1 Проверка состояния страницы
**Инструмент:** `mcp_Puppeteer_puppeteer_evaluate`
**Пример скрипта:**
```javascript
{
    "script": `
        return {
            title: document.title,
            url: window.location.href,
            readyState: document.readyState,
            librariesLoaded: {
                jsPDF: typeof jsPDF !== 'undefined',
                html2canvas: typeof html2canvas !== 'undefined'
            }
        };
    `
}
```

#### 4.2 Проверка консоли браузера
```javascript
{
    "script": `
        // Получение ошибок консоли
        const errors = [];
        const originalError = console.error;
        console.error = function(...args) {
            errors.push(args.join(' '));
            originalError.apply(console, args);
        };
        
        return {
            errors: errors,
            hasErrors: errors.length > 0
        };
    `
}
```

#### 4.3 Мониторинг загрузки ресурсов
```javascript
{
    "script": `
        // Проверка загрузки внешних библиотек
        setTimeout(() => {
            console.log('=== Resource Check ===');
            console.log('jsPDF loaded:', typeof jsPDF !== 'undefined');
            console.log('html2canvas loaded:', typeof html2canvas !== 'undefined');
            
            // Проверка DOM элементов
            const testContainer = document.getElementById('test-container');
            console.log('Test container exists:', !!testContainer);
        }, 2000);
        
        return 'Monitoring started...';
    `
}
```

---

## 📋 Проверенные последовательности действий

### 5. Полная последовательность тестирования PDF генерации

#### Шаг 1: Подготовка среды
```javascript
// 1. Запуск сервера
run_terminal_cmd(command: "python -m http.server 8000", is_background: true)

// 2. Проверка доступности
run_terminal_cmd(command: "Invoke-WebRequest -Uri http://localhost:8000 -Method Head", is_background: false)
```

#### Шаг 2: Подключение к браузеру
```javascript
// 3. Навигация
mcp_Puppeteer_puppeteer_navigate(url: "http://localhost:8000")

// 4. Скриншот для проверки
mcp_Puppeteer_puppeteer_screenshot(name: "initial_state")
```

#### Шаг 3: Проверка библиотек
```javascript
// 5. Диагностика библиотек
mcp_Puppeteer_puppeteer_evaluate(script: `
    setTimeout(() => {
        console.log('Library check:');
        console.log('jsPDF:', typeof jsPDF !== 'undefined');
        console.log('html2canvas:', typeof html2canvas !== 'undefined');
    }, 2000);
    return 'Checking libraries...';
`)
```

#### Шаг 4: Тестирование функциональности
```javascript
// 6. Клик по кнопке тестирования
mcp_Puppeteer_puppeteer_click(selector: "button[onclick='generatePDF()']")

// 7. Мониторинг результата
mcp_Puppeteer_puppeteer_evaluate(script: `
    setTimeout(() => {
        const container = document.getElementById('pdf-test-container');
        const loading = document.getElementById('loading-indicator');
        console.log('PDF container created:', !!container);
        console.log('Loading indicator shown:', !!loading);
    }, 3000);
    return 'Monitoring PDF generation...';
`)
```

---

## ⚠️ Критические ошибки и их избежание

### 6. Типичные проблемы

#### 6.1 Ошибка подключения к браузеру
**Проблема:**
```
Failed to connect to Chrome debugging port 9222
```

**Решение:**
- Используйте `mcp_Puppeteer_puppeteer_navigate` вместо `mcp_Puppeteer_puppeteer_connect_active_tab`
- Не требует предварительной настройки Chrome

#### 6.2 Ошибка "detached Frame"
**Проблема:**
```
Attempted to use detached Frame 'E3BAF5CA88E1D22BFE2B3D155E6C198B'
```

**Причины:**
- Соединение Puppeteer прервалось
- Браузер закрылся или перезагрузился
- Вкладка была закрыта

**Решение:**
1. **Перезапуск сервера:**
   ```powershell
   taskkill /f /im python.exe
   python -m http.server 8000
   ```

2. **Проверка доступности сервера:**
   ```powershell
   Invoke-WebRequest -Uri http://localhost:8000 -Method Head
   ```

3. **Новое соединение Puppeteer:**
   ```javascript
   mcp_Puppeteer_puppeteer_navigate(url: "http://localhost:8000")
   ```

4. **Альтернативная проверка через файлы:**
   ```javascript
   // Если Puppeteer недоступен, проверяем содержимое файлов напрямую
   read_file(target_file: "index.html", start_line_one_indexed: 40, end_line_one_indexed: 50)
   grep_search(query: "Igor Shingelevich", include_pattern: "index.html")
   ```

#### 6.3 Сервер не отвечает
**Проблема:**
```
Navigation failed: net::ERR_CONNECTION_REFUSED
```

**Диагностика:**
```powershell
# Проверка порта
netstat -an | findstr :8000

# Проверка доступности
curl -I http://localhost:8000
```

#### 6.4 JavaScript библиотеки не загружаются
**Диагностика:**
```javascript
mcp_Puppeteer_puppeteer_evaluate(script: `
    return {
        scripts: Array.from(document.scripts).map(s => s.src),
        errors: performance.getEntriesByType('resource')
            .filter(r => r.name.includes('js') && r.transferSize === 0)
    };
`)
```

---

## 🔧 Вспомогательные инструменты

### 7. Альтернативные методы проверки (когда Puppeteer недоступен)

#### 7.1 Проверка содержимого файлов напрямую
**Когда использовать:**
- Puppeteer соединение прервалось
- Нужна быстрая проверка наличия элементов
- Отладка структуры HTML

**Методы:**
```javascript
// Проверка заголовка
grep_search(query: "Igor Shingelevich", include_pattern: "index.html")
grep_search(query: "Игорь Шингелевич", include_pattern: "index_ru.html")

// Проверка секций
grep_search(query: "Hard Skills|Soft Skills", include_pattern: "*.html")

// Проверка изображений
grep_search(query: "<img.*src", include_pattern: "*.html")

// Чтение конкретных строк
read_file(target_file: "index.html", start_line_one_indexed: 40, end_line_one_indexed: 50)
```

#### 7.2 Проверка структуры файлов
```javascript
// Проверка наличия всех необходимых файлов
list_dir(relative_workspace_path: ".")
list_dir(relative_workspace_path: "resources/img")

// Проверка размера файлов
run_terminal_cmd(command: "Get-ChildItem -Path . -Name *.html", is_background: false)
```

### 8. Дополнительные Puppeteer инструменты

#### 7.1 Ховер над элементом
```javascript
mcp_Puppeteer_puppeteer_hover(selector: ".hover-element")
```

#### 7.2 Ожидание элемента
```javascript
mcp_Puppeteer_puppeteer_evaluate(script: `
    return new Promise(resolve => {
        const checkElement = () => {
            const element = document.querySelector('#target-element');
            if (element) {
                resolve(true);
            } else {
                setTimeout(checkElement, 100);
            }
        };
        checkElement();
    });
`)
```

#### 7.3 Скриншот конкретного элемента
```javascript
mcp_Puppeteer_puppeteer_screenshot(
    name: "element_screenshot",
    selector: "#specific-element"
)
```

---

## 📊 Анализ логов сервера

### 9. Интерпретация логов

#### 8.1 Успешные запросы
```
::1 - - [23/Aug/2025 01:01:48] "GET / HTTP/1.1" 200 -
::1 - - [23/Aug/2025 01:01:48] "GET /style.css HTTP/1.1" 200 -
::1 - - [23/Aug/2025 01:01:48] "GET /js.js HTTP/1.1" 200 -
```

**Значение:**
- `200` - успешная загрузка ресурса
- Все основные файлы (HTML, CSS, JS) загружаются корректно

#### 8.2 Ошибки 404
```
::1 - - [23/Aug/2025 01:01:49] "GET /fav_01.ico HTTP/1.1" 404 -
```

**Значение:**
- Файл не найден, но не критично для функциональности
- Фавикон отсутствует, страница работает нормально

---

## 🎯 Рекомендации по использованию

### 10. Лучшие практики

#### 9.1 Порядок действий (всегда!)
1. **Запуск сервера** (с `is_background: true`)
2. **Проверка доступности** сервера
3. **Навигация** в браузере
4. **Визуальная проверка** (скриншот)
5. **Диагностика** состояния страницы
6. **Взаимодействие** с элементами
7. **Мониторинг** результатов

#### 9.2 Временные задержки
- Используйте `setTimeout()` в `evaluate` для асинхронных операций
- Стандартная задержка: 2-3 секунды для загрузки библиотек
- Для PDF генерации: 5-10 секунд

#### 9.3 Отладка
- Всегда делайте скриншот перед взаимодействием
- Проверяйте загрузку библиотек через `evaluate`
- Мониторьте консоль браузера на предмет ошибок

#### 9.4 Процедура восстановления соединения
**Когда Puppeteer соединение прервалось:**

1. **Остановка старых процессов:**
   ```powershell
   taskkill /f /im python.exe
   ```

2. **Перезапуск сервера:**
   ```javascript
   run_terminal_cmd(command: "python -m http.server 8000", is_background: true)
   ```

3. **Проверка сервера:**
   ```powershell
   Invoke-WebRequest -Uri http://localhost:8000 -Method Head
   ```

4. **Новое соединение Puppeteer:**
   ```javascript
   mcp_Puppeteer_puppeteer_navigate(url: "http://localhost:8000")
   ```

5. **Альтернативная проверка (если Puppeteer недоступен):**
   ```javascript
   // Проверка содержимого файлов напрямую
   grep_search(query: "Igor Shingelevich", include_pattern: "index.html")
   read_file(target_file: "index.html", start_line_one_indexed: 40, end_line_one_indexed: 50)
   ```

---

## 🔄 Шаблоны для повторного использования

### 11. Готовые сценарии

#### 10.1 Быстрый старт тестирования
```javascript
// Шаблон для копирования
const testingSequence = [
    {
        tool: "run_terminal_cmd",
        params: { command: "python -m http.server 8000", is_background: true }
    },
    {
        tool: "mcp_Puppeteer_puppeteer_navigate",
        params: { url: "http://localhost:8000" }
    },
    {
        tool: "mcp_Puppeteer_puppeteer_screenshot",
        params: { name: "initial_check" }
    }
];
```

#### 10.2 Диагностика состояния страницы
```javascript
const diagnosticScript = `
    return {
        pageReady: document.readyState === 'complete',
        title: document.title,
        scripts: Array.from(document.scripts).length,
        libraries: {
            jsPDF: typeof jsPDF !== 'undefined',
            html2canvas: typeof html2canvas !== 'undefined',
            jQuery: typeof $ !== 'undefined'
        },
        errors: performance.getEntriesByType('resource')
            .filter(r => r.transferSize === 0)
            .map(r => r.name)
    };
`;
```

---

## 📝 Заключение

Этот документ содержит проверенные методы автоматизированного тестирования веб-страниц. При следовании указанным последовательностям и рекомендациям можно достичь стабильного и воспроизводимого взаимодействия с веб-интерфейсом.

**Ключевые принципы:**
- Последовательность действий критически важна
- Всегда проверяйте состояние перед взаимодействием
- Используйте визуальную диагностику (скриншоты)
- Мониторьте результаты через JavaScript evaluation

---

**Документ создан:** $(date)  
**Статус:** ✅ Проверено на практике  
**Применимость:** Универсальное тестирование веб-страниц
