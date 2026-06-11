/**
 * Show Tracker - Data Export/Import Manager
 * Модуль для экспорта и импорта данных сериалов
 * 
 * Использование:
 * 1. Добавьте этот файл перед закрывающим тегом </body>
 * 2. Вызывайте функции: exportData(), importData()
 */

// ===============================================
// ФУНКЦИЯ ЭКСПОРТА ДАННЫХ
// ===============================================
function exportData() {
    try {
        // Получить данные из localStorage
        const storedData = localStorage.getItem('showTrackerData');
        
        if (!storedData || storedData === '[]') {
            alert('Нет данных для экспорта! Сначала добавьте сериалы.');
            return;
        }

        // Парсим данные
        const data = JSON.parse(storedData);

        // Создаем объект с метаинформацией
        const exportData = {
            version: '1.0',
            exportDate: new Date().toISOString(),
            totalSeries: data.length,
            series: data
        };

        // Преобразуем в JSON строку с красивым форматированием
        const jsonString = JSON.stringify(exportData, null, 2);

        // Создаем Blob
        const blob = new Blob([jsonString], { type: 'application/json' });

        // Создаем URL для скачивания
        const url = URL.createObjectURL(blob);

        // Создаем временный элемент <a> для скачивания
        const link = document.createElement('a');
        link.href = url;
        
        // Формируем имя файла с датой
        const now = new Date();
        const dateStr = now.toISOString().split('T')[0];
        const timeStr = now.toTimeString().split(' ')[0].replace(/:/g, '-');
        link.download = `show-tracker-backup_${dateStr}_${timeStr}.json`;

        // Добавляем на страницу, кликаем и удаляем
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Освобождаем память
        URL.revokeObjectURL(url);

        alert(`✅ Данные успешно экспортированы!\n\nСохранено сериалов: ${data.length}\nФайл: ${link.download}`);

    } catch (error) {
        console.error('Ошибка при экспорте:', error);
        alert('❌ Ошибка при экспорте данных: ' + error.message);
    }
}

// ===============================================
// ФУНКЦИЯ ИМПОРТА ДАННЫХ
// ===============================================
function importData() {
    try {
        // Создаем скрытый input для выбора файла
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json,application/json';
        
        input.onchange = function(e) {
            const file = e.target.files[0];
            
            if (!file) {
                return;
            }

            // Проверяем расширение
            if (!file.name.endsWith('.json')) {
                alert('❌ Пожалуйста, выберите JSON файл!');
                return;
            }

            // Читаем файл
            const reader = new FileReader();
            
            reader.onload = function(event) {
                try {
                    const fileContent = event.target.result;
                    const importedData = JSON.parse(fileContent);

                    // Валидация структуры
                    let series = importedData.series || importedData;

                    // Если это старый формат (прямо массив сериалов)
                    if (Array.isArray(importedData)) {
                        series = importedData;
                    }

                    // Проверяем, что это массив
                    if (!Array.isArray(series)) {
                        alert('❌ Неверный формат файла! Ожидается массив сериалов.');
                        return;
                    }

                    // Проверяем, что каждый элемент имеет нужные поля
                    const isValid = series.every(s => 
                        s.name && 
                        s.startDate && 
                        s.endDate && 
                        typeof s.name === 'string'
                    );

                    if (!isValid) {
                        alert('❌ Некорректный формат данных! Убедитесь, что все сериалы имеют name, startDate и endDate.');
                        return;
                    }

                    // Спрашиваем пользователя: заменить или добавить?
                    const currentData = JSON.parse(localStorage.getItem('showTrackerData') || '[]');
                    
                    let mergeChoice = true;
                    if (currentData.length > 0) {
                        mergeChoice = confirm(
                            `У вас уже есть ${currentData.length} сериалов.\n\n` +
                            'Нажмите:\n' +
                            '✅ OK - добавить новые сериалы (объединить)\n' +
                            '❌ Отмена - заменить все данные'
                        );
                    }

                    let finalData;
                    if (mergeChoice) {
                        // Объединяем данные (избегаем дубликатов по ID)
                        const existingIds = new Set(currentData.map(s => s.id));
                        const newSeries = series.filter(s => !existingIds.has(s.id));
                        finalData = [...currentData, ...newSeries];
                    } else {
                        // Заменяем все данные
                        finalData = series;
                    }

                    // Сохраняем в localStorage
                    localStorage.setItem('showTrackerData', JSON.stringify(finalData));

                    alert(`✅ Данные успешно импортированы!\n\nВсего сериалов: ${finalData.length}\nДобавлено новых: ${finalData.length - currentData.length}`);

                    // Перезагружаем страницу для обновления
                    location.reload();

                } catch (error) {
                    console.error('Ошибка при чтении файла:', error);
                    alert('❌ Ошибка при чтении файла: ' + error.message);
                }
            };

            reader.onerror = function() {
                alert('❌ Ошибка при чтении файла!');
            };

            reader.readAsText(file);
        };

        // Кликаем на input
        input.click();

    } catch (error) {
        console.error('Ошибка при импорте:', error);
        alert('❌ Ошибка при импорте данных: ' + error.message);
    }
}

// ===============================================
// ЭКСПОРТ ДАННЫХ В БУФЕР ОБМЕНА
// ===============================================
function exportDataToClipboard() {
    try {
        const storedData = localStorage.getItem('showTrackerData');
        
        if (!storedData || storedData === '[]') {
            alert('Нет данных для экспорта! Сначала добавьте сериалы.');
            return;
        }

        const data = JSON.parse(storedData);
        const exportData = {
            version: '1.0',
            exportDate: new Date().toISOString(),
            totalSeries: data.length,
            series: data
        };

        const jsonString = JSON.stringify(exportData, null, 2);

        // Копируем в буфер обмена
        navigator.clipboard.writeText(jsonString).then(() => {
            alert(`✅ Данные скопированы в буфер обмена!\n\nСериалов: ${data.length}\n\nВы можете вставить их в текстовой файл и отправить другому человеку.`);
        }).catch(() => {
            alert('❌ Не удалось скопировать в буфер обмена');
        });

    } catch (error) {
        console.error('Ошибка:', error);
        alert('❌ Ошибка при экспорте: ' + error.message);
    }
}

// ===============================================
// ИМПОРТ ДАННЫХ ИЗ БУФЕРА ОБМЕНА
// ===============================================
function importDataFromClipboard() {
    try {
        navigator.clipboard.readText().then((text) => {
            try {
                const importedData = JSON.parse(text);
                let series = importedData.series || importedData;

                if (Array.isArray(importedData)) {
                    series = importedData;
                }

                if (!Array.isArray(series)) {
                    alert('❌ Неверный формат в буфере обмена!');
                    return;
                }

                const isValid = series.every(s => 
                    s.name && s.startDate && s.endDate && typeof s.name === 'string'
                );

                if (!isValid) {
                    alert('❌ Некорректный формат данных!');
                    return;
                }

                const currentData = JSON.parse(localStorage.getItem('showTrackerData') || '[]');
                
                let mergeChoice = true;
                if (currentData.length > 0) {
                    mergeChoice = confirm(
                        `У вас уже есть ${currentData.length} сериалов.\n\n` +
                        'Нажмите:\n' +
                        '✅ OK - добавить новые сериалы\n' +
                        '❌ Отмена - заменить все данные'
                    );
                }

                let finalData;
                if (mergeChoice) {
                    const existingIds = new Set(currentData.map(s => s.id));
                    const newSeries = series.filter(s => !existingIds.has(s.id));
                    finalData = [...currentData, ...newSeries];
                } else {
                    finalData = series;
                }

                localStorage.setItem('showTrackerData', JSON.stringify(finalData));

                alert(`✅ Данные успешно импортированы!\n\nВсего сериалов: ${finalData.length}`);
                location.reload();

            } catch (error) {
                alert('❌ Ошибка: данные в буфере обмена не являются корректным JSON!');
            }
        }).catch(() => {
            alert('❌ Не удалось прочитать буфер обмена. Проверьте разрешения браузера.');
        });

    } catch (error) {
        alert('❌ Ошибка: ' + error.message);
    }
}

// ===============================================
// ОЧИСТИТЬ ВСЕ ДАННЫЕ (ПОЛЕЗНО ДЛЯ ТЕСТИРОВАНИЯ)
// ===============================================
function clearAllData() {
    if (confirm('⚠️ Вы уверены? Все данные будут удалены без возможности восстановления!')) {
        if (confirm('Это действие необратимо! Нажмите OK ещё раз для подтверждения.')) {
            localStorage.setItem('showTrackerData', '[]');
            alert('✅ Все данные удалены!');
            location.reload();
        }
    }
}

console.log('✅ Show Tracker Data Manager загружен!');
console.log('Доступные функции:');
console.log('  - exportData() - Экспортировать в JSON файл');
console.log('  - importData() - Импортировать из JSON файла');
console.log('  - exportDataToClipboard() - Скопировать в буфер обмена');
console.log('  - importDataFromClipboard() - Импортировать из буфера обмена');
console.log('  - clearAllData() - Удалить все данные');
