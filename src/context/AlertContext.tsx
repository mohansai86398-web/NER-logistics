import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { SystemAlert } from '../types/index.js';
import { api } from '../api/client.js';

interface AlertContextType {
  alerts: SystemAlert[];
  unreadCriticalCount: number;
  totalActiveCount: number;
  acknowledgeAlert: (id: string) => Promise<void>;
  refreshAlerts: () => Promise<void>;
  audioEnabled: boolean;
  setAudioEnabled: (val: boolean) => void;
}

const AlertContext = createContext<AlertContextType | undefined>(undefined);

export const AlertProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [alerts, setAlerts] = useState<SystemAlert[]>([]);
  const [audioEnabled, setAudioEnabled] = useState<boolean>(true);

  const refreshAlerts = useCallback(async () => {
    try {
      const data = await api.getAlerts();
      if (Array.isArray(data)) {
        setAlerts(data);
      }
    } catch (err) {
      console.warn('Could not fetch alerts from API:', err);
    }
  }, []);

  useEffect(() => {
    refreshAlerts();
    const interval = setInterval(refreshAlerts, 8000);
    return () => clearInterval(interval);
  }, [refreshAlerts]);

  const acknowledgeAlert = async (id: string) => {
    try {
      await api.acknowledgeAlert(id);
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a));
    } catch (err) {
      console.error('Failed to acknowledge alert:', err);
      setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true } : a));
    }
  };

  const unreadCriticalCount = alerts.filter(a => a.severity === 'CRITICAL' && a.isActive && !a.acknowledged).length;
  const totalActiveCount = alerts.filter(a => a.isActive).length;

  return (
    <AlertContext.Provider value={{
      alerts,
      unreadCriticalCount,
      totalActiveCount,
      acknowledgeAlert,
      refreshAlerts,
      audioEnabled,
      setAudioEnabled
    }}>
      {children}
    </AlertContext.Provider>
  );
};

export const useAlerts = () => {
  const ctx = useContext(AlertContext);
  if (!ctx) throw new Error('useAlerts must be used within an AlertProvider');
  return ctx;
};
