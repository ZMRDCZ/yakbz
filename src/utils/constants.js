// Константы приложения

export const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api';

export const DOCUMENT_TYPES = [
  { value: 'order', label: 'Распоряжение' },
  { value: 'decision', label: 'Решение' },
  { value: 'regulation', label: 'Положение' },
  { value: 'instruction', label: 'Инструкция' },
  { value: 'memo', label: 'Служебная записка' },
  { value: 'protocol', label: 'Протокол' }
];

export const DOCUMENT_STATUSES = [
  { value: 'active', label: 'Действующий', color: '#28a745' },
  { value: 'draft', label: 'Проект', color: '#ffc107' },
  { value: 'cancelled', label: 'Аннулирован', color: '#dc3545' }
];

export const DEPARTMENTS = [
  'КБ ИЦ, Отдел массово-инерционных расчетов, ОСПС КБ',
  'КБ ИЦ',
  'Отдел массово-инерционных расчетов',
  'ОСПС КБ',
  'Конструкторский отдел',
  'Технологический отдел'
];

export const DOCUMENT_THEMES = [
  '#РКД, #весовой контроль',
  '#Организационные вопросы',
  '#Техническая документация',
  '#Качество продукции',
  '#Безопасность труда',
  '#Нормативная документация'
];

export const CANCEL_REASONS = [
  'Истечение срока действия',
  'Изменение нормативной базы',
  'Реорганизация подразделения',
  'Техническая ошибка в документе',
  'Замена новым документом',
  'Решение руководства',
  'Другое'
];

export const FILE_CONSTRAINTS = {
  MAX_SIZE: 10 * 1024 * 1024, // 10 MB
  ALLOWED_TYPES: ['application/pdf'],
  ALLOWED_EXTENSIONS: ['.pdf']
};

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100]
};

export const DATE_FORMATS = {
  DISPLAY: 'dd.MM.yyyy',
  API: 'yyyy-MM-dd',
  FULL: 'dd.MM.yyyy HH:mm'
};

// Роли пользователей
export const USER_ROLES = {
  ADMIN: 'ADMIN',
  DOCUMENT_CREATOR: 'DOCUMENT_CREATOR',
  DOCUMENT_VIEWER: 'DOCUMENT_VIEWER',
  DOCUMENT_CANCELLER: 'DOCUMENT_CANCELLER'
};

// Коды ошибок API
export const ERROR_CODES = {
  DOCUMENT_NOT_FOUND: 'DOCUMENT_NOT_FOUND',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  FILE_STORAGE_ERROR: 'FILE_STORAGE_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  FORBIDDEN: 'FORBIDDEN',
  INTERNAL_ERROR: 'INTERNAL_ERROR'
};

// Настройки уведомлений
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info'
};

export const NOTIFICATION_DURATION = 5000; // 5 секунд

// Настройки поиска
export const SEARCH_CONFIG = {
  MIN_SEARCH_LENGTH: 2,
  DEBOUNCE_DELAY: 300 // мс
};

// Локальное хранилище ключи
export const LOCAL_STORAGE_KEYS = {
  USER_PREFERENCES: 'user_preferences',
  LAST_SEARCH: 'last_search',
  TABLE_SETTINGS: 'table_settings'
};