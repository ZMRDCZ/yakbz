// Сервис для работы с API нормативных документов
class DocumentService {
  constructor() {
    this.baseURL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8080/api';
    this.timeout = 30000; // 30 секунд
  }

  // Приватный метод для выполнения HTTP запросов
  async makeRequest(url, options = {}) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${this.baseURL}${url}`, {
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      // Если response пустой, возвращаем null
      const text = await response.text();
      return text ? JSON.parse(text) : null;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error('Превышено время ожидания запроса');
      }
      throw error;
    }
  }

  // Приватный метод для загрузки файлов
  async uploadFile(url, formData) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${this.baseURL}${url}`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const text = await response.text();
      return text ? JSON.parse(text) : null;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error('Превышено время ожидания загрузки файла');
      }
      throw error;
    }
  }

  /**
   * Получить список всех документов
   * @param {Object} filters - Фильтры для поиска документов
   * @returns {Promise<Array>} - Массив документов
   */
  async getDocuments(filters = {}) {
    try {
      const queryParams = new URLSearchParams();
      
      Object.keys(filters).forEach(key => {
        if (filters[key]) {
          queryParams.append(key, filters[key]);
        }
      });

      const queryString = queryParams.toString();
      const url = `/documents${queryString ? `?${queryString}` : ''}`;
      
      const data = await this.makeRequest(url);
      
      // Если данные не получены с сервера, возвращаем моковые данные для демонстрации
      if (!data) {
        return this.getMockDocuments();
      }
      
      return data;
    } catch (error) {
      console.error('Ошибка при получении документов:', error);
      // В случае ошибки возвращаем моковые данные для демонстрации
      return this.getMockDocuments();
    }
  }

  /**
   * Получить документ по ID
   * @param {string|number} id - ID документа
   * @returns {Promise<Object>} - Документ
   */
  async getDocumentById(id) {
    try {
      return await this.makeRequest(`/documents/${id}`);
    } catch (error) {
      console.error(`Ошибка при получении документа ${id}:`, error);
      throw error;
    }
  }

  /**
   * Создать новый документ
   * @param {FormData} formData - Данные формы с файлом
   * @returns {Promise<Object>} - Созданный документ
   */
  async createDocument(formData) {
    try {
      return await this.uploadFile('/documents', formData);
    } catch (error) {
      console.error('Ошибка при создании документа:', error);
      throw error;
    }
  }

  /**
   * Обновить документ
   * @param {string|number} id - ID документа
   * @param {FormData} formData - Обновленные данные
   * @returns {Promise<Object>} - Обновленный документ
   */
  async updateDocument(id, formData) {
    try {
      return await this.uploadFile(`/documents/${id}`, formData);
    } catch (error) {
      console.error(`Ошибка при обновлении документа ${id}:`, error);
      throw error;
    }
  }

  /**
   * Аннулировать документ
   * @param {FormData} formData - Данные об аннулировании
   * @returns {Promise<Object>} - Результат аннулирования
   */
  async cancelDocument(formData) {
    try {
      return await this.uploadFile('/documents/cancel', formData);
    } catch (error) {
      console.error('Ошибка при аннулировании документа:', error);
      throw error;
    }
  }

  /**
   * Удалить документ
   * @param {string|number} id - ID документа
   * @returns {Promise<void>}
   */
  async deleteDocument(id) {
    try {
      await this.makeRequest(`/documents/${id}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error(`Ошибка при удалении документа ${id}:`, error);
      throw error;
    }
  }

  /**
   * Скачать файл документа
   * @param {string|number} id - ID документа
   * @returns {Promise<Blob>} - Файл документа
   */
  async downloadDocument(id) {
    try {
      const response = await fetch(`${this.baseURL}/documents/${id}/download`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.blob();
    } catch (error) {
      console.error(`Ошибка при скачивании документа ${id}:`, error);
      throw error;
    }
  }

  /**
   * Получить статистику документов
   * @returns {Promise<Object>} - Статистика
   */
  async getDocumentStats() {
    try {
      return await this.makeRequest('/documents/stats');
    } catch (error) {
      console.error('Ошибка при получении статистики:', error);
      // Возвращаем базовую статистику в случае ошибки
      return {
        total: 0,
        active: 0,
        cancelled: 0,
        draft: 0
      };
    }
  }

  /**
   * Поиск документов
   * @param {string} query - Поисковый запрос
   * @param {Object} filters - Дополнительные фильтры
   * @returns {Promise<Array>} - Результаты поиска
   */
  async searchDocuments(query, filters = {}) {
    try {
      const searchParams = {
        q: query,
        ...filters
      };
      
      return await this.getDocuments(searchParams);
    } catch (error) {
      console.error('Ошибка при поиске документов:', error);
      throw error;
    }
  }

  /**
   * Получить список подразделений
   * @returns {Promise<Array>} - Список подразделений
   */
  async getDepartments() {
    try {
      const data = await this.makeRequest('/departments');
      return data || [
        'КБ ИЦ',
        'Отдел массово-инерционных расчетов',
        'ОСПС КБ',
        'Конструкторский отдел',
        'Технологический отдел'
      ];
    } catch (error) {
      console.error('Ошибка при получении подразделений:', error);
      return [
        'КБ ИЦ',
        'Отдел массово-инерционных расчетов',
        'ОСПС КБ'
      ];
    }
  }

  /**
   * Получить типы документов
   * @returns {Promise<Array>} - Список типов документов
   */
  async getDocumentTypes() {
    try {
      const data = await this.makeRequest('/document-types');
      return data || [
        { value: 'order', label: 'Распоряжение' },
        { value: 'decision', label: 'Решение' },
        { value: 'regulation', label: 'Положение' },
        { value: 'instruction', label: 'Инструкция' }
      ];
    } catch (error) {
      console.error('Ошибка при получении типов документов:', error);
      return [
        { value: 'order', label: 'Распоряжение' },
        { value: 'decision', label: 'Решение' }
      ];
    }
  }

  // Моковые данные для демонстрации
  getMockDocuments() {
    return [
      {
        id: 1,
        name: 'О назначении в ОСПС КБ ответственных за согласование документов на выпуск и изменение РКД, разрабатываемой ОСПС КБ, в части весового контроля',
        registrationNumber: 'ИЦ-2122',
        project: 'МС-21',
        copyNumber: 1,
        type: 'Распоряжение',
        createdDate: '2025-07-14',
        issuingDepartments: 'КБ ИЦ, Отдел массово-инерционных расчетов, ОСПС КБ',
        department: 'КБ ИЦ, Отдел массово-инерционных расчетов, ОСПС КБ',
        theme: '#РКД, #весовой контроль',
        status: 'active',
        developmentNumber: '',
        fileUrl: '/files/document-1.pdf'
      },
      {
        id: 2,
        name: 'Об утверждении положения о техническом контроле качества продукции',
        registrationNumber: 'ИЦ-2123',
        project: 'МС-22',
        copyNumber: 1,
        type: 'Решение',
        createdDate: '2025-06-15',
        issuingDepartments: 'КБ ИЦ',
        department: 'КБ ИЦ',
        theme: '#Качество продукции',
        status: 'draft',
        developmentNumber: '',
        fileUrl: '/files/document-2.pdf'
      },
      {
        id: 3,
        name: 'О внесении изменений в регламент проектных работ',
        registrationNumber: 'ИЦ-2121',
        project: 'МС-21',
        copyNumber: 2,
        type: 'Распоряжение',
        createdDate: '2025-05-20',
        issuingDepartments: 'ОСПС КБ',
        department: 'ОСПС КБ',
        theme: '#Организационные вопросы',
        status: 'cancelled',
        developmentNumber: 'ИЦ-2124',
        fileUrl: '/files/document-3.pdf'
      }
    ];
  }
}

// Экспортируем экземпляр сервиса
export default new DocumentService();