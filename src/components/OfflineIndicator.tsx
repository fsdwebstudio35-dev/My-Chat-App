import React, { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw, CloudCheck } from 'lucide-react';
import { db } from '../db/db';

interface OfflineIndicatorProps {
  onOpenOfflineModal: () => void;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ onOpenOfflineModal }) => {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [pendingCount, setPendingCount] = useState<number>(0);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const checkPendingQueue = async () => {
      try {
        const count = await db.syncQueue.count();
        setPendingCount(count);
      } catch (e) {
        console.error(e);
      }
    };

    checkPendingQueue();
    const interval = setInterval(checkPendingQueue, 5000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, []);

  const handleManualSync = async () => {
    setIsSyncing(true);
    setTimeout(async () => {
      await db.syncQueue.clear();
      setPendingCount(0);
      setIsSyncing(false);
    }, 1500);
  };

  return (
    <div 
      onClick={onOpenOfflineModal}
      className={`px-3 py-1.5 text-xs font-medium flex items-center justify-between cursor-pointer transition-colors ${
        isOnline 
          ? pendingCount > 0 ? 'bg-amber-500 text-white' : 'bg-emerald-800/90 text-emerald-100 hover:bg-emerald-800'
          : 'bg-zinc-800 text-amber-300 hover:bg-zinc-700 border-b border-zinc-700'
      }`}
    >
      <div className="flex items-center space-x-2">
        {isOnline ? (
          <>
            <Wifi className="w-3.5 h-3.5 animate-pulse" />
            <span>{pendingCount > 0 ? `Online • ${pendingCount} pending syncs` : 'Online • Cloud Sync Active'}</span>
          </>
        ) : (
          <>
            <WifiOff className="w-3.5 h-3.5" />
            <span>Offline Mode • Saved locally to IndexedDB</span>
          </>
        )}
      </div>

      {isOnline && pendingCount > 0 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleManualSync();
          }}
          disabled={isSyncing}
          className="flex items-center space-x-1 bg-white/20 hover:bg-white/30 px-2 py-0.5 rounded text-[11px] transition-colors"
        >
          <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
          <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
        </button>
      )}
    </div>
  );
};
