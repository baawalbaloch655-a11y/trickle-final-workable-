import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useCompanyChannel } from '../../hooks/useCompanyChannel';
import { useNotificationChannel } from '../../hooks/useNotificationChannel';
import { useAuthStore } from '../../store/authStore';

export const AppShell = () => {
  const location = useLocation();
  const [title, setTitle] = useState('Dashboard');
  const { user } = useAuthStore();
  
  useCompanyChannel(user?.company_id);
  useNotificationChannel(user?.id);

  useEffect(() => {
    const path = location.pathname.split('/')[1];
    if (path) {
      setTitle(path.charAt(0).toUpperCase() + path.slice(1).replace('-', ' '));
    } else {
      setTitle('Dashboard');
    }
  }, [location]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />
      <Header title={title} />
      <main className="ml-60 pt-16 p-6">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
