import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FileText, Plus, AlertTriangle, Search, Settings } from 'lucide-react';
import './Header.css';

const Header = () => {
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <div className="header-brand">
            <FileText className="brand-icon" />
            <div className="brand-text">
              <h1 className="brand-title">Нормативные документы ИЦ</h1>
              <p className="brand-subtitle">Система управления документооборотом</p>
            </div>
          </div>
          
          <nav className="header-nav">
            <Link 
              to="/documents" 
              className={`nav-link ${isActive('/documents') ? 'active' : ''}`}
            >
              <FileText size={18} />
              <span>Все документы</span>
            </Link>
            
            <Link 
              to="/documents/new" 
              className={`nav-link ${isActive('/documents/new') ? 'active' : ''}`}
            >
              <Plus size={18} />
              <span>Создать документ</span>
            </Link>
            
            <Link 
              to="/documents/cancel" 
              className={`nav-link ${isActive('/documents/cancel') ? 'active' : ''}`}
            >
              <AlertTriangle size={18} />
              <span>Аннулировать</span>
            </Link>
          </nav>
          
          <div className="header-actions">
            <button className="action-btn" title="Поиск">
              <Search size={18} />
            </button>
            <button className="action-btn" title="Настройки">
              <Settings size={18} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;