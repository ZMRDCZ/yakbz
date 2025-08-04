import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  Plus, 
  Download, 
  Eye, 
  Edit, 
  Trash2, 
  FileText,
  Calendar,
  Building,
  User,
  CheckCircle,
  AlertCircle,
  Clock
} from 'lucide-react';
import DocumentService from '../../services/DocumentService';
import './DocumentList.css';

const DocumentList = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    documentType: '',
    department: '',
    status: '',
    dateFrom: '',
    dateTo: ''
  });
  const [selectedDocuments, setSelectedDocuments] = useState([]);
  const [showFilters, setShowFilters] = useState(false);

  // Статистика документов
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    cancelled: 0,
    draft: 0
  });

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const data = await DocumentService.getDocuments();
      setDocuments(data);
      
      // Подсчет статистики
      const statsData = {
        total: data.length,
        active: data.filter(doc => doc.status === 'active').length,
        cancelled: data.filter(doc => doc.status === 'cancelled').length,
        draft: data.filter(doc => doc.status === 'draft').length
      };
      setStats(statsData);
    } catch (error) {
      console.error('Ошибка загрузки документов:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (value) => {
    setSearchTerm(value);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      documentType: '',
      department: '',
      status: '',
      dateFrom: '',
      dateTo: ''
    });
    setSearchTerm('');
  };

  const toggleDocumentSelection = (documentId) => {
    setSelectedDocuments(prev => 
      prev.includes(documentId)
        ? prev.filter(id => id !== documentId)
        : [...prev, documentId]
    );
  };

  const selectAllDocuments = () => {
    const filteredDocs = getFilteredDocuments();
    const allSelected = filteredDocs.every(doc => selectedDocuments.includes(doc.id));
    
    if (allSelected) {
      setSelectedDocuments([]);
    } else {
      setSelectedDocuments(filteredDocs.map(doc => doc.id));
    }
  };

  const getFilteredDocuments = () => {
    return documents.filter(doc => {
      const matchesSearch = !searchTerm || 
        doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.department.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesType = !filters.documentType || doc.type === filters.documentType;
      const matchesDepartment = !filters.department || doc.department === filters.department;
      const matchesStatus = !filters.status || doc.status === filters.status;

      let matchesDateRange = true;
      if (filters.dateFrom || filters.dateTo) {
        const docDate = new Date(doc.createdDate);
        const fromDate = filters.dateFrom ? new Date(filters.dateFrom) : null;
        const toDate = filters.dateTo ? new Date(filters.dateTo) : null;
        
        matchesDateRange = (!fromDate || docDate >= fromDate) && 
                          (!toDate || docDate <= toDate);
      }

      return matchesSearch && matchesType && matchesDepartment && matchesStatus && matchesDateRange;
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'active': { label: 'Действующий', class: 'badge-success', icon: CheckCircle },
      'cancelled': { label: 'Аннулирован', class: 'badge-danger', icon: AlertCircle },
      'draft': { label: 'Проект', class: 'badge-warning', icon: Clock }
    };

    const config = statusConfig[status] || { label: status, class: 'badge-secondary', icon: FileText };
    const IconComponent = config.icon;

    return (
      <span className={`badge ${config.class}`}>
        <IconComponent size={12} />
        {config.label}
      </span>
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ru-RU');
  };

  const filteredDocuments = getFilteredDocuments();

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner"></div>
        <span>Загрузка документов...</span>
      </div>
    );
  }

  return (
    <div className="document-list">
      {/* Хлебные крошки */}
      <nav className="breadcrumb">
        <span className="breadcrumb-item active">Все нормативные документы ИЦ</span>
      </nav>

      {/* Статистика */}
      <div className="stats-card">
        <h2>Статистика документов</h2>
        <div className="stats-grid">
          <div className="stat-item">
            <div className="stat-number">{stats.total}</div>
            <div className="stat-label">Всего документов</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">{stats.active}</div>
            <div className="stat-label">Действующие</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">{stats.draft}</div>
            <div className="stat-label">Проекты</div>
          </div>
          <div className="stat-item">
            <div className="stat-number">{stats.cancelled}</div>
            <div className="stat-label">Аннулированы</div>
          </div>
        </div>
      </div>

      {/* Панель инструментов */}
      <div className="toolbar">
        <div className="toolbar-left">
          {/* Поиск */}
          <div className="search-box">
            <Search className="search-icon" size={16} />
            <input
              type="text"
              className="form-control search-input"
              placeholder="Поиск по названию, номеру или подразделению..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
            />
          </div>

          {/* Кнопка фильтров */}
          <button 
            className={`btn btn-outline-primary ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter size={16} />
            Фильтры
          </button>
        </div>

        <div className="toolbar-right">
          <Link to="/documents/new" className="btn btn-primary">
            <Plus size={16} />
            Создать проект решения
          </Link>
        </div>
      </div>

      {/* Панель фильтров */}
      {showFilters && (
        <div className="card filter-panel">
          <div className="card-body">
            <div className="filter-section">
              <div className="filter-group">
                <label className="filter-label">Тип документа</label>
                <select 
                  className="form-control filter-select"
                  value={filters.documentType}
                  onChange={(e) => handleFilterChange('documentType', e.target.value)}
                >
                  <option value="">Все типы</option>
                  <option value="order">Распоряжение</option>
                  <option value="decision">Решение</option>
                  <option value="regulation">Положение</option>
                  <option value="instruction">Инструкция</option>
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Подразделение</label>
                <select 
                  className="form-control filter-select"
                  value={filters.department}
                  onChange={(e) => handleFilterChange('department', e.target.value)}
                >
                  <option value="">Все подразделения</option>
                  <option value="КБ ИЦ">КБ ИЦ</option>
                  <option value="Отдел массово-инерционных расчетов">Отдел массово-инерционных расчетов</option>
                  <option value="ОСПС КБ">ОСПС КБ</option>
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Статус</label>
                <select 
                  className="form-control filter-select"
                  value={filters.status}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                >
                  <option value="">Все статусы</option>
                  <option value="active">Действующий</option>
                  <option value="draft">Проект</option>
                  <option value="cancelled">Аннулирован</option>
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label">Дата с</label>
                <input
                  type="date"
                  className="form-control"
                  value={filters.dateFrom}
                  onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                />
              </div>

              <div className="filter-group">
                <label className="filter-label">Дата по</label>
                <input
                  type="date"
                  className="form-control"
                  value={filters.dateTo}
                  onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                />
              </div>

              <button className="btn btn-secondary" onClick={clearFilters}>
                Очистить
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Информация о выборе */}
      {selectedDocuments.length > 0 && (
        <div className="selection-info">
          <span>Выбрано документов: {selectedDocuments.length}</span>
          <div className="selection-actions">
            <button className="btn btn-outline-primary">
              <Download size={16} />
              Скачать выбранные
            </button>
            <button className="btn btn-outline-danger">
              <Trash2 size={16} />
              Удалить выбранные
            </button>
          </div>
        </div>
      )}

      {/* Таблица документов */}
      <div className="card">
        <div className="card-header">
          <h3>Документы моего подразделения ({filteredDocuments.length})</h3>
        </div>
        <div className="table-responsive">
          <table className="table table-hover">
            <thead>
              <tr>
                <th width="40">
                  <input
                    type="checkbox"
                    checked={filteredDocuments.length > 0 && filteredDocuments.every(doc => selectedDocuments.includes(doc.id))}
                    onChange={selectAllDocuments}
                  />
                </th>
                <th>№</th>
                <th>Действие</th>
                <th>Регистрационный номер</th>
                <th>Проект</th>
                <th>№ экземпляра</th>
                <th>Наименование документа</th>
                <th>Тип документа</th>
                <th>Дата введения</th>
                <th>Выпускаемые подразделения</th>
                <th>Подразделения</th>
                <th>Тематика документа</th>
                <th>Актуальность</th>
                <th>№ разрабатываемого</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocuments.map((document, index) => (
                <tr key={document.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedDocuments.includes(document.id)}
                      onChange={() => toggleDocumentSelection(document.id)}
                    />
                  </td>
                  <td>{index + 1}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-icon" title="Просмотр">
                        <Eye size={16} />
                      </button>
                      <button className="btn-icon" title="Добавить в избранное">
                        ⭐
                      </button>
                    </div>
                  </td>
                  <td>{document.registrationNumber}</td>
                  <td>{document.project}</td>
                  <td>{document.copyNumber}</td>
                  <td>
                    <div className="document-name">
                      <FileText size={16} className="document-icon" />
                      <span>{document.name}</span>
                    </div>
                  </td>
                  <td>{document.type}</td>
                  <td>
                    <div className="date-cell">
                      <Calendar size={14} />
                      {formatDate(document.createdDate)}
                    </div>
                  </td>
                  <td>{document.issuingDepartments}</td>
                  <td>
                    <div className="department-cell">
                      <Building size={14} />
                      {document.department}
                    </div>
                  </td>
                  <td>{document.theme}</td>
                  <td>{getStatusBadge(document.status)}</td>
                  <td>{document.developmentNumber}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Пустое состояние */}
      {filteredDocuments.length === 0 && !loading && (
        <div className="empty-state">
          <FileText className="empty-state-icon" size={48} />
          <h3 className="empty-state-title">Документы не найдены</h3>
          <p className="empty-state-description">
            {searchTerm || Object.values(filters).some(f => f) 
              ? 'Попробуйте изменить параметры поиска или фильтрации'
              : 'В системе пока нет документов. Создайте первый документ.'
            }
          </p>
          {!searchTerm && !Object.values(filters).some(f => f) && (
            <Link to="/documents/new" className="btn btn-primary">
              <Plus size={16} />
              Создать первый документ
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default DocumentList;