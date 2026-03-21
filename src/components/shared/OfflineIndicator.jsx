import React, { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Wifi, WifiOff, RefreshCw } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function OfflineIndicator() {
  const [online, setOnline] = useState(navigator.onLine);
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(null);

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleSync = async () => {
    if (!online) return;
    setSyncing(true);
    
    try {
      const deviceId = localStorage.getItem('device_id') || crypto.randomUUID();
      localStorage.setItem('device_id', deviceId);
      
      const lastSyncTime = localStorage.getItem('last_sync');
      const pendingUploads = JSON.parse(localStorage.getItem('pending_uploads') || '[]');

      const response = await base44.functions.invoke('syncDevice', {
        deviceId,
        lastSync: lastSyncTime,
        pendingUploads
      });

      if (response.data.success) {
        localStorage.setItem('last_sync', response.data.sync_timestamp);
        localStorage.setItem('pending_uploads', '[]');
        setLastSync(new Date());
      }
    } catch (error) {
      console.error('Sync failed:', error);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Badge 
        variant="outline" 
        className={`flex items-center gap-1.5 ${
          online ? 'border-emerald-300 bg-emerald-50 text-emerald-700' : 'border-red-300 bg-red-50 text-red-700'
        }`}
      >
        {online ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
        {online ? 'Online' : 'Offline'}
      </Badge>
      
      {online && (
        <button
          onClick={handleSync}
          disabled={syncing}
          className="p-1.5 rounded hover:bg-gray-100 transition-colors"
          title="Sync now"
        >
          <RefreshCw className={`w-4 h-4 text-gray-500 ${syncing ? 'animate-spin' : ''}`} />
        </button>
      )}
      
      {lastSync && (
        <span className="text-xs text-gray-400">
          Last: {lastSync.toLocaleTimeString()}
        </span>
      )}
    </div>
  );
}