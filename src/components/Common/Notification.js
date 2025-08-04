import React, { useState, useEffect } from 'react';
import { CheckCircle, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import './Notification.css';

const Notification = ({ 
  type = 'info', 
  message, 
  title,
  duration = 5000, 
  onClose,
  position = 'top-right',
  closable = true 
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Показываем уведомление
    const showTimer = setTimeout(() => setIsVisible(true), 50);
    
    // Автоматически скрываем уведомление
    const hideTimer = setTimeout(() => {
      handleClose();
    }, duration);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, [duration]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      setIsVisible(false);
      if (onClose) onClose();
    }, 300);
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle size={20} />;
      case 'error':
        return <XCircle size={20} />;
      case 'warning':
        return <AlertTriangle size={20} />;
      case 'info':
      default:
        return <Info size={20} />;
    }
  };

  if (!isVisible && !isExiting) return null;

  return (
    <div 
      className={`notification notification-${type} notification-${position} ${
        isVisible && !isExiting ? 'notification-show' : ''
      } ${isExiting ? 'notification-exit' : ''}`}
    >
      <div className="notification-content">
        <div className="notification-icon">
          {getIcon()}
        </div>
        <div className="notification-body">
          {title && <div className="notification-title">{title}</div>}
          <div className="notification-message">{message}</div>
        </div>
        {closable && (
          <button 
            className="notification-close"
            onClick={handleClose}
            aria-label="Закрыть уведомление"
          >
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

// Контейнер для уведомлений
export const NotificationContainer = ({ notifications = [], onRemove }) => {
  return (
    <div className="notification-container">
      {notifications.map((notification) => (
        <Notification
          key={notification.id}
          {...notification}
          onClose={() => onRemove(notification.id)}
        />
      ))}
    </div>
  );
};

// Хук для управления уведомлениями
export const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);

  const addNotification = (notification) => {
    const id = Date.now() + Math.random();
    const newNotification = {
      id,
      ...notification,
    };
    
    setNotifications(prev => [...prev, newNotification]);
    
    return id;
  };

  const removeNotification = (id) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  // Методы для быстрого создания уведомлений
  const success = (message, title, options = {}) => {
    return addNotification({ type: 'success', message, title, ...options });
  };

  const error = (message, title, options = {}) => {
    return addNotification({ type: 'error', message, title, ...options });
  };

  const warning = (message, title, options = {}) => {
    return addNotification({ type: 'warning', message, title, ...options });
  };

  const info = (message, title, options = {}) => {
    return addNotification({ type: 'info', message, title, ...options });
  };

  return {
    notifications,
    addNotification,
    removeNotification,
    clearNotifications,
    success,
    error,
    warning,
    info
  };
};

export default Notification;