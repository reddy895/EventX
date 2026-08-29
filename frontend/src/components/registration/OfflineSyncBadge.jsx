import React from 'react';
import { useOfflineSync } from '../../hooks/useOfflineSync';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';

export const OfflineSyncBadge = () => {
  const { isOnline, queueCount, isSyncing, syncQueue } = useOfflineSync();

  if (isOnline && queueCount === 0) return null;

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 shadow-sm animate-fadeIn">
      {isOnline ? (
        <Wifi className="w-3.5 h-3.5 text-emerald-600" />
      ) : (
        <WifiOff className="w-3.5 h-3.5 text-amber-600" />
      )}
      <span className="font-medium">
        {!isOnline ? 'Offline Mode' : `${queueCount} Check-in(s) Pending Sync`}
      </span>
      {queueCount > 0 && isOnline && (
        <button
          onClick={syncQueue}
          disabled={isSyncing}
          className="ml-2 flex items-center gap-1 font-bold text-blue-700 hover:underline"
        >
          <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
          <span>Sync Now</span>
        </button>
      )}
    </div>
  );
};
