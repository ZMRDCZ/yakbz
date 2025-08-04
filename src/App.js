import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Layout/Header';
import DocumentList from './components/Documents/DocumentList';
import DocumentForm from './components/Documents/DocumentForm';
import DocumentCancel from './components/Documents/DocumentCancel';
import { NotificationContainer, useNotifications } from './components/Common/Notification';
import './App.css';

function App() {
  const { notifications, removeNotification } = useNotifications();

  return (
    <Router>
      <div className="App">
        <Header />
        <main className="main-content">
          <div className="container">
            <Routes>
              <Route path="/" element={<Navigate to="/documents" replace />} />
              <Route path="/documents" element={<DocumentList />} />
              <Route path="/documents/new" element={<DocumentForm />} />
              <Route path="/documents/cancel" element={<DocumentCancel />} />
            </Routes>
          </div>
        </main>
        
        {/* Контейнер уведомлений */}
        <NotificationContainer 
          notifications={notifications}
          onRemove={removeNotification}
        />
      </div>
    </Router>
  );
}

export default App;