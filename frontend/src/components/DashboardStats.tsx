import { useState, useEffect } from 'react';
import { 
  Activity, TrendingUp, Clock, Zap, BarChart3, Target, 
  ArrowUpRight, ArrowDownRight, AlertTriangle, Wifi, WifiOff
} from 'lucide-react';
import { PredictionResult } from '../types';

interface DashboardStatsProps {
  predictions: PredictionResult[];
}

export const DashboardStats = ({ predictions }: DashboardStatsProps) => {
  const [uptime, setUptime] = useState('00:00:00');
  const [uptimeSeconds, setUptimeSeconds] = useState(0);
  const [apiStatus, setApiStatus] = useState<'online' | 'offline' | 'checking'>('checking');
  const [apiLatency, setApiLatency] = useState<number | null>(null);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      setUptimeSeconds(elapsed);
      const h = String(Math.floor(elapsed / 3600)).padStart(2, '0');
      const m = String(Math.floor((elapsed % 3600) / 60)).padStart(2, '0');
      const s = String(elapsed % 60).padStart(2, '0');
      setUptime(`${h}:${m}:${s}`);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Ping API every 15s
  useEffect(() => {
    const ping = async () => {
      try {
        const t0 = performance.now();
        const res = await fetch('http://localhost:8000/docs', { method: 'HEAD', signal: AbortSignal.timeout(5000) });
        const latency = Math.round(performance.now() - t0);
        setApiLatency(latency);
        setApiStatus(res.ok || res.status === 405 ? 'online' : 'offline');
      } catch {
        setApiStatus('offline');
        setApiLatency(null);
      }
    };
    ping();
    const interval = setInterval(ping, 15000);
    return () => clearInterval(interval);
  }, []);

  const totalPredictions = predictions.length;
  const avgConfidence = totalPredictions > 0
    ? predictions.reduce((s, p) => s + p.confidence, 0) / totalPredictions
    : 0;
  const lastPrediction = predictions[0];
  const anomalyCount = predictions.reduce((s, p) => s + (p.anomalies?.length || 0), 0);
  
  const classCounts: Record<string, number> = {};
  predictions.forEach(p => {
    classCounts[p.aqi_class] = (classCounts[p.aqi_class] || 0) + 1;
  });
  const mostFrequentClass = Object.entries(classCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';

  const predRate = uptimeSeconds > 60 ? (totalPredictions / (uptimeSeconds / 60)).toFixed(1) : totalPredictions > 0 ? totalPredictions.toString() : '0';

  // Confidence sparkline (last 10)
  const sparklineData = predictions.slice(0, 10).map(p => p.confidence).reverse();
  const sparkMax = Math.max(...sparklineData, 100);
  const sparkMin = Math.min(...sparklineData, 0);

  const classColors: Record<string, string> = {
    'Good': '#22c55e', 'Moderate': '#eab308', 'Poor': '#f97316',
    'Very Poor': '#ef4444', 'Severe': '#dc2626', 'Hazardous': '#991b1b',
  };

  const stats = [
    { label: 'Total Predictions', value: totalPredictions.toString(), icon: BarChart3, color: 'indigo',
      change: totalPredictions > 0 ? '+' + totalPredictions : '—', changeColor: 'text-emerald-400', changeIcon: ArrowUpRight },
    { label: 'Avg Confidence', value: avgConfidence > 0 ? `${avgConfidence.toFixed(1)}%` : '—', icon: Target, color: 'purple',
      change: avgConfidence > 75 ? 'High' : avgConfidence > 50 ? 'Moderate' : avgConfidence > 0 ? 'Low' : '—',
      changeColor: avgConfidence > 75 ? 'text-emerald-400' : avgConfidence > 50 ? 'text-amber-400' : 'text-slate-500',
      changeIcon: avgConfidence > 50 ? ArrowUpRight : ArrowDownRight },
    { label: 'Session Uptime', value: uptime, icon: Clock, color: 'teal',
      change: 'Live', changeColor: 'text-emerald-400', changeIcon: Activity },
    { label: 'Pred. Rate', value: `${predRate}/min`, icon: Zap, color: 'amber',
      change: 'This session', changeColor: 'text-slate-500', changeIcon: TrendingUp },
  ];

  return (
    <div className="space-y-4">
      {/* API Health Bar */}
      <div className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border text-xs font-medium transition-all ${
        apiStatus === 'online' 
          ? 'bg-emerald-500/5 border-emerald-500/15 text-emerald-400' 
          : apiStatus === 'offline' 
          ? 'bg-rose-500/5 border-rose-500/15 text-rose-400'
          : 'bg-slate-500/5 border-slate-500/15 text-slate-400'
      }`}>
        {apiStatus === 'online' ? (
          <Wifi className="w-3.5 h-3.5" />
        ) : apiStatus === 'offline' ? (
          <WifiOff className="w-3.5 h-3.5" />
        ) : (
          <div className="w-3.5 h-3.5 border-2 border-slate-400/30 border-t-slate-400 rounded-full animate-spin" />
        )}
        <span className="font-bold uppercase tracking-wider">
          API {apiStatus === 'online' ? 'Connected' : apiStatus === 'offline' ? 'Offline' : 'Checking...'}
        </span>
        {apiLatency !== null && (
          <>
            <div className="w-px h-3 bg-current opacity-20" />
            <span className="font-mono">{apiLatency}ms</span>
          </>
        )}
        <span className={`ml-auto w-2 h-2 rounded-full ${
          apiStatus === 'online' ? 'bg-emerald-400 animate-pulse' : apiStatus === 'offline' ? 'bg-rose-400' : 'bg-slate-400'
        }`} />
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const ChangeIcon = stat.changeIcon;
          return (
            <div 
              key={stat.label} 
              className={`p-5 bg-[#0f111a]/80 rounded-2xl border border-${stat.color}-500/15 backdrop-blur-sm relative overflow-hidden group hover:border-${stat.color}-500/30 transition-all duration-300`}
            >
              <div className={`absolute top-0 right-0 w-20 h-20 bg-${stat.color}-500/5 rounded-full blur-[40px] -mr-5 -mt-5 pointer-events-none`} />
              <div className="flex items-center gap-2 mb-3 relative">
                <div className={`p-1.5 bg-${stat.color}-500/15 rounded-lg`}>
                  <Icon className={`w-3.5 h-3.5 text-${stat.color}-400`} />
                </div>
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{stat.label}</span>
              </div>
              <p className="text-2xl font-black text-white mb-1 relative">{stat.value}</p>
              <div className="flex items-center gap-1 relative">
                <ChangeIcon className={`w-3 h-3 ${stat.changeColor}`} />
                <span className={`text-[11px] font-semibold ${stat.changeColor}`}>{stat.change}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Row: Summary + Sparkline + Class Dist */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Quick Summary */}
        <div className="flex flex-col gap-2.5 p-4 bg-[#0f111a]/60 rounded-xl border border-white/5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 font-semibold">Dominant Class</span>
            <span className="text-slate-200 font-bold">{mostFrequentClass}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 font-semibold">Anomalies</span>
            <span className={`font-bold ${anomalyCount > 0 ? 'text-rose-400' : 'text-slate-400'}`}>
              {anomalyCount > 0 && <AlertTriangle className="w-3 h-3 inline mr-1" />}
              {anomalyCount}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 font-semibold">Last Result</span>
            <span className="text-slate-200 font-bold">{lastPrediction ? lastPrediction.aqi_class : '—'}</span>
          </div>
        </div>

        {/* Confidence Sparkline */}
        <div className="p-4 bg-[#0f111a]/60 rounded-xl border border-white/5">
          <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-2">Confidence Trend</p>
          {sparklineData.length > 1 ? (
            <svg viewBox={`0 0 ${sparklineData.length * 20} 40`} className="w-full h-8" preserveAspectRatio="none">
              <defs>
                <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#818cf8" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d={`M0,40 ${sparklineData.map((v, i) => `L${i * 20},${40 - ((v - sparkMin) / (sparkMax - sparkMin || 1)) * 36}`).join(' ')} L${(sparklineData.length - 1) * 20},40 Z`}
                fill="url(#sparkGrad)"
              />
              <polyline
                points={sparklineData.map((v, i) => `${i * 20},${40 - ((v - sparkMin) / (sparkMax - sparkMin || 1)) * 36}`).join(' ')}
                fill="none" stroke="#818cf8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
              />
              <circle
                cx={(sparklineData.length - 1) * 20}
                cy={40 - ((sparklineData[sparklineData.length - 1] - sparkMin) / (sparkMax - sparkMin || 1)) * 36}
                r="3" fill="#818cf8"
              />
            </svg>
          ) : (
            <p className="text-xs text-slate-600 text-center py-1">Run predictions to see trend</p>
          )}
        </div>

        {/* Mini Class Distribution */}
        <div className="p-4 bg-[#0f111a]/60 rounded-xl border border-white/5">
          <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-2">Class Distribution</p>
          {totalPredictions > 0 ? (
            <div className="space-y-1.5">
              {Object.entries(classCounts).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([cls, count]) => (
                <div key={cls} className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400 w-16 truncate">{cls}</span>
                  <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${(count / totalPredictions) * 100}%`, backgroundColor: classColors[cls] || '#64748b' }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono w-4 text-right">{count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-600 text-center py-1">No data yet</p>
          )}
        </div>
      </div>
    </div>
  );
};
