import { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

export const useOfflineSync = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [offlineQueue, setOfflineQueue] = useState(() => {
    try {
      const stored = localStorage.getItem('offline_checkins');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  });
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Save queue changes to localStorage
  useEffect(() => {
    localStorage.setItem('offline_checkins', JSON.stringify(offlineQueue));
  }, [offlineQueue]);

  // Auto-sync when coming back online
  useEffect(() => {
    if (isOnline && offlineQueue.length > 0 && !isSyncing) {
      syncQueue();
    }
  }, [isOnline, offlineQueue]);

  const addOfflineCheckIn = (qrCode, eventId) => {
    const item = {
      qrCode,
      eventId,
      timestamp: new Date().toISOString(),
      id: `offline-${Date.now()}-${Math.random()}`,
    };
    setOfflineQueue((prev) => [...prev, item]);
    toast.success('Check-in queued locally (Offline Mode)');
    return item;
  };

  const syncQueue = async () => {
    if (offlineQueue.length === 0 || isSyncing) return;

    try {
      setIsSyncing(true);
      const res = await api.post('/registrations/offline-sync', {
        checkIns: offlineQueue,
      });

      toast.success(res.data.message || 'Offline queue synced with server!');
      setOfflineQueue([]);
    } catch (err) {
      console.error('Failed to sync offline checkins', err);
      toast.error('Sync failed. Will retry automatically.');
    } finally {
      setIsSyncing(false);
    }
  };

  return {
    isOnline,
    offlineQueue,
    isSyncing,
    addOfflineCheckIn,
    syncQueue,
    queueCount: offlineQueue.length,
  };
};
