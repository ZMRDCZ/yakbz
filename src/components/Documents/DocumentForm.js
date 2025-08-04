import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Save, 
  Upload, 
  X, 
  FileText, 
  Calendar, 
  Building, 
  Users, 
  Hash,
  ArrowLeft,
  CheckCircle
} from 'lucide-react';
import DocumentService from '../../services/DocumentService';
import './DocumentForm.css';

const DocumentForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    documentType: '',
    documentName: '',
    registrationNumber: '',
    createdDate: new Date().toISOString().split('T')[0],
    issuingDepartments: '',
    relatedDepartments: '',
    documentTheme: '',
    file: null,
    distributeToRelatedDepartments: false
  });
  
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const documentTypes = [
    { value: 'order', label: 'Распоряжение' },
    { value: 'decision', label: 'Решение' },
    { value: 'regulation', label: 'Положение' },
    { value: 'instruction', label: 'Инструкция' },
    { value: 'memo', label: 'Служебная записка' },
    { value: 'protocol', label: 'Протокол' }
  ];

  const departments = [
    'КБ ИЦ, Отдел массово-инерционных расчетов, ОСПС КБ',
    'КБ ИЦ',
    'Отдел массово-инерционных расчетов',
    'ОСПС КБ',
    'Конструкторский отдел',
    'Технологический отдел'
  ];

  const themes = [
    '#РКД, #весовой контроль',
    '#Организационные вопросы',
    '#Техническая документация',
    '#Качество продукции',
    '#Безопасность труда',
    '#Нормативная документация'
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    
    if (type === 'file') {
      setFormData(prev => ({
        ...prev,
        [name]: files[0]
      }));
    } else if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }

    // Очистка ошибки для поля при изменении
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.documentType) {
      newErrors.documentType = 'Выберите тип документа';
    }

    if (!formData.documentName.trim()) {
      newErrors.documentName = 'Введите наименование документа';
    }

    if (!formData.registrationNumber.trim()) {
      newErrors.registrationNumber = 'Введите регистрационный номер';
    }

    if (!formData.createdDate) {
      newErrors.createdDate = 'Укажите дату введения документа';
    }

    if (!formData.issuingDepartments.trim()) {
      newErrors.issuingDepartments = 'Выберите выпускаемые подразделения';
    }

    if (!formData.relatedDepartments.trim()) {
      newErrors.relatedDepartments = 'Выберите подразделения, к которым относится документ';
    }

    if (!formData.documentTheme.trim()) {
      newErrors.documentTheme = 'Выберите тематику документа';
    }

    if (!formData.file) {
      newErrors.file = 'Выберите файл документа в формате PDF';
    } else if (formData.file && !formData.file.name.toLowerCase().endsWith('.pdf')) {
      newErrors.file = 'Файл должен быть в формате PDF';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setSuccessMessage('');

    try {
      const formDataToSend = new FormData();
      
      Object.keys(formData).forEach(key => {
        if (formData[key] !== null && formData[key] !== undefined) {
          formDataToSend.append(key, formData[key]);
        }
      });

      await DocumentService.createDocument(formDataToSend);
      
      setSuccessMessage('Документ успешно создан и загружен в систему');
      
      // Перенаправление на список документов через 2 секунды
      setTimeout(() => {
        navigate('/documents');
      }, 2000);

    } catch (error) {
      console.error('Ошибка при создании документа:', error);
      setErrors({ 
        submit: 'Произошла ошибка при создании документа. Попробуйте еще раз.' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/documents');
  };

  return (
    <div className="document-form">
      {/* Хлебные крошки */}
      <nav className="breadcrumb">
        <Link to="/documents" className="breadcrumb-item">
          Все нормативные документы ИЦ
        </Link>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-item active">Введите информацию о документе</span>
      </nav>

      {/* Заголовок страницы */}
      <div className="page-header">
        <div className="d-flex align-items-center gap-2">
          <Link to="/documents" className="btn-back">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="page-title">Введите информацию о документе</h1>
            <p className="page-description">
              Заполните все обязательные поля для создания нормативного документа
            </p>
          </div>
        </div>
      </div>

      {/* Сообщение об успехе */}
      {successMessage && (
        <div className="alert alert-success">
          <CheckCircle size={20} />
          {successMessage}
        </div>
      )}

      {/* Ошибка отправки */}
      {errors.submit && (
        <div className="alert alert-danger">
          {errors.submit}
        </div>
      )}

      <div className="form-container">
        <div className="form-main">
          {/* Основная форма */}
          <div className="card">
            <div className="card-header">
              <h2>Информация о документе</h2>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit} className="document-form-content">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label required">
                      <FileText size={16} />
                      Тип файла
                    </label>
                    <select
                      name="documentType"
                      value={formData.documentType}
                      onChange={handleInputChange}
                      className={`form-control form-select ${errors.documentType ? 'is-invalid' : ''}`}
                      required
                    >
                      <option value="">Выберите тип документа</option>
                      {documentTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                    {errors.documentType && (
                      <div className="invalid-feedback">{errors.documentType}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label required">
                      <Hash size={16} />
                      Регистрационный номер
                    </label>
                    <input
                      type="text"
                      name="registrationNumber"
                      value={formData.registrationNumber}
                      onChange={handleInputChange}
                      className={`form-control ${errors.registrationNumber ? 'is-invalid' : ''}`}
                      placeholder="Введите регистрационный номер"
                      required
                    />
                    {errors.registrationNumber && (
                      <div className="invalid-feedback">{errors.registrationNumber}</div>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label required">
                    Наименование документа
                  </label>
                  <input
                    type="text"
                    name="documentName"
                    value={formData.documentName}
                    onChange={handleInputChange}
                    className={`form-control ${errors.documentName ? 'is-invalid' : ''}`}
                    placeholder="Введите полное наименование документа"
                    required
                  />
                  {errors.documentName && (
                    <div className="invalid-feedback">{errors.documentName}</div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label required">
                    <Calendar size={16} />
                    Дата введения документа
                  </label>
                  <input
                    type="date"
                    name="createdDate"
                    value={formData.createdDate}
                    onChange={handleInputChange}
                    className={`form-control ${errors.createdDate ? 'is-invalid' : ''}`}
                    required
                  />
                  {errors.createdDate && (
                    <div className="invalid-feedback">{errors.createdDate}</div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label required">
                    <Building size={16} />
                    Выпускаемые подразделения
                  </label>
                  <select
                    name="issuingDepartments"
                    value={formData.issuingDepartments}
                    onChange={handleInputChange}
                    className={`form-control form-select ${errors.issuingDepartments ? 'is-invalid' : ''}`}
                    required
                  >
                    <option value="">Выберите подразделения</option>
                    {departments.map((dept, index) => (
                      <option key={index} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                  {errors.issuingDepartments && (
                    <div className="invalid-feedback">{errors.issuingDepartments}</div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label required">
                    <Users size={16} />
                    Подразделения, к которым относится данный документ
                  </label>
                  <select
                    name="relatedDepartments"
                    value={formData.relatedDepartments}
                    onChange={handleInputChange}
                    className={`form-control form-select ${errors.relatedDepartments ? 'is-invalid' : ''}`}
                    required
                  >
                    <option value="">Выберите подразделения</option>
                    {departments.map((dept, index) => (
                      <option key={index} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                  {errors.relatedDepartments && (
                    <div className="invalid-feedback">{errors.relatedDepartments}</div>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label required">
                    Тематика документа
                  </label>
                  <select
                    name="documentTheme"
                    value={formData.documentTheme}
                    onChange={handleInputChange}
                    className={`form-control form-select ${errors.documentTheme ? 'is-invalid' : ''}`}
                    required
                  >
                    <option value="">Выберите тематику</option>
                    {themes.map((theme, index) => (
                      <option key={index} value={theme}>
                        {theme}
                      </option>
                    ))}
                  </select>
                  {errors.documentTheme && (
                    <div className="invalid-feedback">{errors.documentTheme}</div>
                  )}
                </div>

                <div className="form-group">
                  <div className="checkbox-group">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        name="distributeToRelatedDepartments"
                        checked={formData.distributeToRelatedDepartments}
                        onChange={handleInputChange}
                      />
                      <span className="checkmark"></span>
                      Разослать данный документ по ответственным подразделениям
                    </label>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Панель загрузки файла */}
        <div className="form-sidebar">
          <div className="card">
            <div className="card-header">
              <h3>Выберите файл в формате PDF</h3>
            </div>
            <div className="card-body">
              <div className="file-upload-area">
                <div className={`file-drop-zone ${formData.file ? 'has-file' : ''} ${errors.file ? 'is-invalid' : ''}`}>
                  {formData.file ? (
                    <div className="file-info">
                      <FileText size={48} className="file-icon" />
                      <div className="file-details">
                        <div className="file-name">{formData.file.name}</div>
                        <div className="file-size">
                          {(formData.file.size / 1024 / 1024).toFixed(2)} MB
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn-remove-file"
                        onClick={() => setFormData(prev => ({ ...prev, file: null }))}
                      >
                        <X size={20} />
                      </button>
                    </div>
                  ) : (
                    <div className="file-drop-content">
                      <Upload size={48} className="upload-icon" />
                      <p>Перетащите файл сюда или</p>
                      <label className="btn btn-outline-primary file-input-label">
                        Выбрать файл
                        <input
                          type="file"
                          name="file"
                          onChange={handleInputChange}
                          accept=".pdf"
                          className="file-input"
                        />
                      </label>
                    </div>
                  )}
                </div>
                {errors.file && (
                  <div className="invalid-feedback">{errors.file}</div>
                )}
                <div className="file-upload-hint">
                  Поддерживаются только PDF файлы размером до 10 MB
                </div>
              </div>
            </div>
          </div>

          {/* Кнопки действий */}
          <div className="form-actions">
            <button
              type="submit"
              onClick={handleSubmit}
              disabled={loading}
              className="btn btn-primary btn-lg"
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Сохранение...
                </>
              ) : (
                <>
                  <Save size={20} />
                  Сохранить и загрузить
                </>
              )}
            </button>
            
            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className="btn btn-secondary btn-lg"
            >
              <X size={20} />
              Отмена
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentForm;