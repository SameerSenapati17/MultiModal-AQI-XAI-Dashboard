import { PieChart } from 'lucide-react';
import { AQIBreakdownItem } from '../types';

interface AQIBreakdownProps {
  breakdown?: AQIBreakdownItem[];
}

const POLLUTANT_COLORS: Record<string, string> = {
  'PM2.5': '#818cf8',
  'PM10': '#a78bfa',
  'NO2': '#f472b6',
  'CO': '#38bdf8',
  'SO2': '#34d399',
};

export const AQIBreakdown = ({ breakdown }: AQIBreakdownProps) => {
  if (!breakdown || breakdown.length === 0) return null;

  const total = breakdown.reduce((sum, b) => sum + b.percentage, 0);

  // Build donut segments
  let cumulativePercent = 0;
  const segments = breakdown.map((item) => {
    const start = cumulativePercent;
    cumulativePercent += item.percentage;
    return { ...item, start, end: cumulativePercent };
  });

  // SVG donut chart
  const radius = 50;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="p-6 bg-gradient-to-br from-[#1a1d24]/80 to-[#12141a]/80 backdrop-blur-sm rounded-2xl border border-indigo-500/20 shadow-inner relative overflow-hidden group transition-all duration-500 hover:border-indigo-500/40">
      <div className="absolute top-0 left-0 w-40 h-40 bg-indigo-500/5 rounded-full blur-[60px] -ml-10 -mt-10 pointer-events-none" />

      <div className="flex items-center gap-3 mb-5 relative">
        <div className="p-2.5 bg-indigo-500/20 rounded-xl border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.15)]">
          <PieChart className="w-5 h-5 text-indigo-400" />
        </div>
        <div>
          <h3 className="font-bold text-white tracking-tight">AQI Score Breakdown</h3>
          <p className="text-xs text-slate-400 mt-0.5">Individual pollutant contribution to overall AQI</p>
        </div>
        <span className="ml-auto text-[10px] font-bold px-2 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded uppercase tracking-wider hidden sm:block">
          SUB-INDEX
        </span>
      </div>

      <div className="flex items-center gap-8 relative">
        {/* Donut Chart */}
        <div className="relative flex-shrink-0">
          <svg width="140" height="140" viewBox="0 0 140 140" className="transform -rotate-90">
            {/* Background circle */}
            <circle cx="70" cy="70" r={radius} stroke="#1e293b" strokeWidth="16" fill="none" />
            
            {/* Segments */}
            {segments.map((seg, idx) => {
              const offset = circumference - (seg.start / total) * circumference;
              const length = (seg.percentage / total) * circumference;
              const color = POLLUTANT_COLORS[seg.pollutant] || '#64748b';
              
              return (
                <circle
                  key={idx}
                  cx="70" cy="70" r={radius}
                  stroke={color}
                  strokeWidth="16"
                  fill="none"
                  strokeDasharray={`${length} ${circumference - length}`}
                  strokeDashoffset={offset}
                  className="transition-all duration-700"
                  style={{ filter: `drop-shadow(0 0 4px ${color}30)` }}
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-black text-white">AQI</span>
            <span className="text-[10px] text-slate-400 font-bold uppercase">Breakdown</span>
          </div>
        </div>

        {/* Legend & Values */}
        <div className="flex-1 space-y-2.5">
          {breakdown.map((item, idx) => {
            const color = POLLUTANT_COLORS[item.pollutant] || '#64748b';
            return (
              <div key={idx} className="flex items-center gap-3 group/item hover:bg-white/[0.02] px-2 py-1 rounded-lg transition-colors cursor-default">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}50` }}
                />
                <span className="text-sm font-semibold text-slate-300 w-12">{item.pollutant}</span>
                <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${item.percentage}%`, backgroundColor: color }}
                  />
                </div>
                <span className="text-xs font-black text-slate-200 w-12 text-right">{item.percentage.toFixed(1)}%</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
