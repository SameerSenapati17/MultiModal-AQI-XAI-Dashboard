import { useState, useEffect } from 'react';
import { Circle } from 'lucide-react';

interface StatusIndicatorProps {
  apiUrl: string;
}

export const StatusIndicator = ({ apiUrl }: StatusIndicatorProps) => {
  const [isOnline, setIsOnline] = useState<boolean | null>(null);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const response = await fetch(`${apiUrl}/health`, { method: 'GET' });
        setIsOnline(response.ok);
      } catch {
        setIsOnline(false);
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 10000);

    return () => clearInterval(interval);
  }, [apiUrl]);

  if (isOnline === null) {
    return (
      <div className="flex items-center gap-2 text-gray-400">
        <Circle className="w-3 h-3 animate-pulse" />
        <span className="text-sm">Checking...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div className="relative">
        <Circle
          className={`w-3 h-3 ${isOnline ? 'text-green-400 fill-green-400' : 'text-red-400 fill-red-400'}`}
        />
        {isOnline && (
          <Circle className="w-3 h-3 text-green-400 fill-green-400 absolute inset-0 animate-ping" />
        )}
      </div>
      <span className={`text-sm ${isOnline ? 'text-green-400' : 'text-red-400'}`}>
        {isOnline ? 'Connected' : 'Offline'}
      </span>
    </div>
  );
};
