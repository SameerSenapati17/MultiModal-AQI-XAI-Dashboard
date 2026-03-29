import { AlertTriangle, AlertOctagon } from 'lucide-react';
import { AnomalyItem } from '../types';

interface AnomalyAlertProps {
  anomalies?: AnomalyItem[];
}

export const AnomalyAlert = ({ anomalies }: AnomalyAlertProps) => {
  if (!anomalies || anomalies.length === 0) return null;

  return (
    <div className="p-5 bg-gradient-to-r from-rose-950/40 to-amber-950/30 backdrop-blur-sm rounded-2xl border border-rose-500/30 shadow-[0_0_30px_rgba(244,63,94,0.08)] relative overflow-hidden animate-fade-in">
      {/* Pulsing background */}
      <div className="absolute inset-0 bg-rose-500/5 animate-pulse pointer-events-none" style={{ animationDuration: '3s' }} />
      
      <div className="flex items-center gap-3 mb-4 relative">
        <div className="p-2 bg-rose-500/20 rounded-xl border border-rose-500/30 animate-pulse">
          <AlertOctagon className="w-5 h-5 text-rose-400" />
        </div>
        <div>
          <h3 className="font-bold text-rose-300 tracking-tight">⚠ Unusual Pollution Pattern Detected</h3>
          <p className="text-xs text-rose-400/60 mt-0.5">Anomalous deviations from 24-hour baseline</p>
        </div>
      </div>

      <div className="space-y-2.5 relative">
        {anomalies.map((anomaly, idx) => (
          <div
            key={idx}
            className={`flex items-center gap-3 p-3 rounded-xl border transition-all duration-300 ${
              anomaly.severity === 'critical'
                ? 'bg-red-950/40 border-red-500/30'
                : 'bg-amber-950/30 border-amber-500/20'
            }`}
          >
            <AlertTriangle className={`w-4 h-4 flex-shrink-0 ${
              anomaly.severity === 'critical' ? 'text-red-400' : 'text-amber-400'
            }`} />
            
            <div className="flex-1 min-w-0">
              <p className="text-sm text-slate-200 font-medium">{anomaly.text}</p>
              <div className="flex items-center gap-3 mt-1.5">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                  anomaly.severity === 'critical'
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                    : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}>
                  {anomaly.severity}
                </span>
                <span className="text-[10px] text-slate-500">
                  z-score: <span className="text-slate-300 font-mono font-bold">{anomaly.z_score.toFixed(1)}σ</span>
                </span>
                <span className="text-[10px] text-slate-500">
                  Baseline: <span className="text-slate-300 font-mono">{anomaly.mean_24h.toFixed(3)}</span>
                </span>
              </div>
            </div>

            <span className={`text-xs font-black ${anomaly.direction === 'spike' ? 'text-rose-400' : 'text-sky-400'}`}>
              {anomaly.direction === 'spike' ? '📈' : '📉'} {anomaly.pollutant}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
