import { DATE_FORMATS, FILE_CONSTRAINTS } from './constants';

/**
 * Форматирование даты для отображения
 * @param {string|Date} date - Дата для форматирования
 * @param {string} format - Формат даты (по умолчанию DATE_FORMATS.DISPLAY)
 * @returns {string} Отформатированная дата
 */
export const formatDate = (date, format = DATE_FORMATS.DISPLAY) => {
  if (!date) return '';
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) return '';
  
  return dateObj.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

/**
 * Форматирование даты и времени
 * @param {string|Date} date - Дата для форматирования
 * @returns {string} Отформатированная дата и время
 */
export const formatDateTime = (date) => {
  if (!date) return '';
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) return '';
  
  return dateObj.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Форматирование размера файла
 * @param {number} bytes - Размер в байтах
 * @returns {string} Отформатированный размер
 */
export const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Валидация файла
 * @param {File} file - Файл для валидации
 * @returns {Object} Результат валидации
 */
export const validateFile = (file) => {
  const errors = [];
  
  if (!file) {
    errors.push('Файл не выбран');
    return { isValid: false, errors };
  }
  
  // Проверка размера
  if (file.size > FILE_CONSTRAINTS.MAX_SIZE) {
    errors.push(`Размер файла не должен превышать ${formatFileSize(FILE_CONSTRAINTS.MAX_SIZE)}`);
  }
  
  // Проверка типа
  if (!FILE_CONSTRAINTS.ALLOWED_TYPES.includes(file.type)) {
    errors.push('Поддерживаются только PDF файлы');
  }
  
  // Проверка расширения
  const extension = '.' + file.name.split('.').pop().toLowerCase();
  if (!FILE_CONSTRAINTS.ALLOWED_EXTENSIONS.includes(extension)) {
    errors.push('Неподдерживаемое расширение файла');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Debounce функция
 * @param {Function} func - Функция для вызова
 * @param {number} wait - Задержка в миллисекундах
 * @returns {Function} Debounced функция
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Удаление HTML тегов из строки
 * @param {string} html - HTML строка
 * @returns {string} Чистый текст
 */
export const stripHtml = (html) => {
  if (!html) return '';
  return html.replace(/<[^>]*>/g, '');
};

/**
 * Обрезание текста с многоточием
 * @param {string} text - Текст для обрезания
 * @param {number} maxLength - Максимальная длина
 * @returns {string} Обрезанный текст
 */
export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};

/**
 * Проверка на пустую строку
 * @param {string} str - Строка для проверки
 * @returns {boolean} true если строка пустая или содержит только пробелы
 */
export const isEmpty = (str) => {
  return !str || str.trim().length === 0;
};

/**
 * Капитализация первой буквы
 * @param {string} str - Строка
 * @returns {string} Строка с заглавной первой буквой
 */
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Генерация уникального ID
 * @returns {string} Уникальный ID
 */
export const generateId = () => {
  return Math.random().toString(36).substr(2, 9);
};

/**
 * Сравнение версий
 * @param {string} version1 - Первая версия
 * @param {string} version2 - Вторая версия
 * @returns {number} -1, 0, или 1
 */
export const compareVersions = (version1, version2) => {
  const parts1 = version1.split('.').map(Number);
  const parts2 = version2.split('.').map(Number);
  
  const maxLength = Math.max(parts1.length, parts2.length);
  
  for (let i = 0; i < maxLength; i++) {
    const part1 = parts1[i] || 0;
    const part2 = parts2[i] || 0;
    
    if (part1 < part2) return -1;
    if (part1 > part2) return 1;
  }
  
  return 0;
};

/**
 * Проверка поддержки браузером определенной функции
 * @param {string} feature - Название функции
 * @returns {boolean} Поддерживается ли функция
 */
export const isFeatureSupported = (feature) => {
  switch (feature) {
    case 'fileApi':
      return window.File && window.FileReader && window.FileList && window.Blob;
    case 'dragAndDrop':
      return 'draggable' in document.createElement('div');
    case 'localStorage':
      try {
        const test = 'test';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
      } catch (e) {
        return false;
      }
    default:
      return false;
  }
};

/**
 * Сохранение данных в localStorage
 * @param {string} key - Ключ
 * @param {any} value - Значение
 */
export const saveToLocalStorage = (key, value) => {
  if (!isFeatureSupported('localStorage')) return;
  
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Ошибка сохранения в localStorage:', error);
  }
};

/**
 * Получение данных из localStorage
 * @param {string} key - Ключ
 * @param {any} defaultValue - Значение по умолчанию
 * @returns {any} Значение из localStorage или значение по умолчанию
 */
export const getFromLocalStorage = (key, defaultValue = null) => {
  if (!isFeatureSupported('localStorage')) return defaultValue;
  
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error('Ошибка чтения из localStorage:', error);
    return defaultValue;
  }
};

/**
 * Удаление элемента из localStorage
 * @param {string} key - Ключ
 */
export const removeFromLocalStorage = (key) => {
  if (!isFeatureSupported('localStorage')) return;
  
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.error('Ошибка удаления из localStorage:', error);
  }
};

/**
 * Получение параметров URL
 * @returns {Object} Объект с параметрами URL
 */
export const getUrlParams = () => {
  const params = new URLSearchParams(window.location.search);
  const result = {};
  
  for (const [key, value] of params) {
    result[key] = value;
  }
  
  return result;
};

/**
 * Построение URL с параметрами
 * @param {string} baseUrl - Базовый URL
 * @param {Object} params - Параметры
 * @returns {string} URL с параметрами
 */
export const buildUrlWithParams = (baseUrl, params) => {
  const url = new URL(baseUrl, window.location.origin);
  
  Object.keys(params).forEach(key => {
    if (params[key] !== null && params[key] !== undefined && params[key] !== '') {
      url.searchParams.append(key, params[key]);
    }
  });
  
  return url.toString();
};

/**
 * Копирование текста в буфер обмена
 * @param {string} text - Текст для копирования
 * @returns {Promise<boolean>} Успешность операции
 */
export const copyToClipboard = async (text) => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    } else {
      // Fallback для старых браузеров
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      return successful;
    }
  } catch (error) {
    console.error('Ошибка копирования в буфер обмена:', error);
    return false;
  }
};

/**
 * Проверка мобильного устройства
 * @returns {boolean} true если мобильное устройство
 */
export const isMobile = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

/**
 * Получение размера экрана
 * @returns {Object} Размеры экрана
 */
export const getScreenSize = () => {
  return {
    width: window.innerWidth,
    height: window.innerHeight,
    isMobile: isMobile(),
    isTablet: window.innerWidth >= 768 && window.innerWidth < 1024,
    isDesktop: window.innerWidth >= 1024
  };
};