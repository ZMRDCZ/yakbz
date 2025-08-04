import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  AlertTriangle, 
  Upload, 
  X, 
  FileText, 
  Calendar, 
  ArrowLeft,
  CheckCircle,
  Save
} from 'lucide-react';
import DocumentService from '../../services/DocumentService';
import './DocumentCancel.css';

const DocumentCancel = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    cancelReason: '',
    developmentNumber: '',
    developmentDeadline: '',
    notes: '',
    newFile: null
  });
  
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const cancelReasons = [
    'Истечение срока действия',
    'Изменение нормативной базы',
    'Реорганизация подразделения',
    'Техническая ошибка в документе',
    'Замена новым документом',
    'Решение руководства',
    'Другое'
  ];

  const handleInputChange = (e) => {
    const { name, value, type, files } = e.target;
    
    if (type === 'file') {
      setFormData(prev => ({
        ...prev,
        [name]: files[0]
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

    if (!formData.cancelReason.trim()) {
      newErrors.cancelReason = 'Укажите причину аннулирования';
    }

    if (formData.newFile && !formData.newFile.name.toLowerCase().endsWith('.pdf')) {
      newErrors.newFile = 'Файл должен быть в формате PDF';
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
        if (formData[key] !== null && formData[key] !== undefined && formData[key] !== '') {
          formDataToSend.append(key, formData[key]);
        }
      });

      await DocumentService.cancelDocument(formDataToSend);
      
      setSuccessMessage('Документ успешно аннулирован');
      
      // Перенаправление на список документов через 2 секунды
      setTimeout(() => {
        navigate('/documents');
      }, 2000);

    } catch (error) {
      console.error('Ошибка при аннулировании документа:', error);
      setErrors({ 
        submit: 'Произошла ошибка при аннулировании документа. Попробуйте еще раз.' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/documents');
  };

  return (
    <div className="document-cancel">
      {/* Хлебные крошки */}
      <nav className="breadcrumb">
        <Link to="/documents" className="breadcrumb-item">
          Все нормативные документы ИЦ
        </Link>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-item active">Аннулирование документа</span>
      </nav>

      {/* Заголовок страницы */}
      <div className="page-header">
        <div className="d-flex align-items-center gap-2">
          <Link to="/documents" className="btn-back">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="page-title">Аннулирование документа</h1>
            <p className="page-description">
              Укажите причину аннулирования и дополнительную информацию
            </p>
          </div>
        </div>
      </div>

      {/* Предупреждение */}
      <div className="alert alert-warning">
        <AlertTriangle size={20} />
        <div>
          <strong>Внимание!</strong> После аннулирования документ будет помечен как недействующий 
          и не будет отображаться в активных документах.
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
              <h2>Информация об аннулировании</h2>
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit} className="cancel-form-content">
                <div className="form-group">
                  <label className="form-label required">
                    <AlertTriangle size={16} />
                    Причина аннулирования
                  </label>
                  <select
                    name="cancelReason"
                    value={formData.cancelReason}
                    onChange={handleInputChange}
                    className={`form-control form-select ${errors.cancelReason ? 'is-invalid' : ''}`}
                    required
                  >
                    <option value="">Выберите причину</option>
                    {cancelReasons.map((reason, index) => (
                      <option key={index} value={reason}>
                        {reason}
                      </option>
                    ))}
                  </select>
                  {errors.cancelReason && (
                    <div className="invalid-feedback">{errors.cancelReason}</div>
                  )}
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">
                      № разрабатываемого/измененного НД
                    </label>
                    <input
                      type="text"
                      name="developmentNumber"
                      value={formData.developmentNumber}
                      onChange={handleInputChange}
                      className="form-control"
                      placeholder="Введите номер разрабатываемого документа"
                    />
                    <div className="form-hint">
                      Укажите номер документа, который заменит аннулируемый (если применимо)
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">
                      <Calendar size={16} />
                      Срок разработки/изменения НД
                    </label>
                    <input
                      type="date"
                      name="developmentDeadline"
                      value={formData.developmentDeadline}
                      onChange={handleInputChange}
                      className="form-control"
                    />
                    <div className="form-hint">
                      Плановая дата готовности нового документа
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    Примечание
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    className="form-control"
                    rows="4"
                    placeholder="Дополнительная информация об аннулировании..."
                  />
                  <div className="form-hint">
                    Укажите дополнительные детали, комментарии или ссылки на связанные документы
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
              <h3>Выберите новый файл в формате PDF</h3>
              <p className="card-subtitle">Опционально</p>
            </div>
            <div className="card-body">
              <div className="file-upload-area">
                <div className={`file-drop-zone ${formData.newFile ? 'has-file' : ''} ${errors.newFile ? 'is-invalid' : ''}`}>
                  {formData.newFile ? (
                    <div className="file-info">
                      <FileText size={48} className="file-icon" />
                      <div className="file-details">
                        <div className="file-name">{formData.newFile.name}</div>
                        <div className="file-size">
                          {(formData.newFile.size / 1024 / 1024).toFixed(2)} MB
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn-remove-file"
                        onClick={() => setFormData(prev => ({ ...prev, newFile: null }))}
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
                          name="newFile"
                          onChange={handleInputChange}
                          accept=".pdf"
                          className="file-input"
                        />
                      </label>
                    </div>
                  )}
                </div>
                {errors.newFile && (
                  <div className="invalid-feedback">{errors.newFile}</div>
                )}
                <div className="file-upload-hint">
                  Загрузите исправленную версию документа, если она есть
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
              className="btn btn-danger btn-lg"
            >
              {loading ? (
                <>
                  <div className="spinner"></div>
                  Аннулирование...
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

export default DocumentCancel;