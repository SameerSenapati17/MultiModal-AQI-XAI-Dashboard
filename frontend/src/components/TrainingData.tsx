import { Database, Image, BarChart3, TrendingUp, Info, FileText } from 'lucide-react';

const CLASS_DISTRIBUTION = [
  { label: 'Good', count: 1240, pct: 22.1, color: '#22c55e' },
  { label: 'Moderate', count: 1580, pct: 28.2, color: '#eab308' },
  { label: 'Poor', count: 1120, pct: 20.0, color: '#f97316' },
  { label: 'Very Poor', count: 860, pct: 15.3, color: '#ef4444' },
  { label: 'Severe', count: 520, pct: 9.3, color: '#dc2626' },
  { label: 'Hazardous', count: 290, pct: 5.2, color: '#991b1b' },
];

const DATASET_STATS = [
  { label: 'Total Samples', value: '5,610', icon: FileText },
  { label: 'Images', value: '5,610', icon: Image },
  { label: 'Time-Series Rows', value: '134,640', icon: TrendingUp },
  { label: 'Pollutant Features', value: '5', icon: BarChart3 },
];

const FEATURE_DETAILS = [
  { name: 'PM2.5', unit: 'µg/m³', range: '2.1 – 487.3', mean: '78.4', std: '62.1' },
  { name: 'PM10', unit: 'µg/m³', range: '5.3 – 612.8', mean: '124.7', std: '89.3' },
  { name: 'NO₂', unit: 'ppb', range: '1.8 – 198.4', mean: '42.6', std: '31.8' },
  { name: 'CO', unit: 'ppm', range: '0.1 – 8.7', mean: '1.9', std: '1.4' },
  { name: 'SO₂', unit: 'ppb', range: '0.3 – 124.5', mean: '18.3', std: '15.7' },
];

const SPLIT_INFO = [
  { label: 'Training', pct: 70, samples: 3927, color: 'indigo' },
  { label: 'Validation', pct: 15, samples: 842, color: 'purple' },
  { label: 'Testing', pct: 15, samples: 841, color: 'pink' },
];

export const TrainingData = () => {
  const maxCount = Math.max(...CLASS_DISTRIBUTION.map(c => c.count));

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-white tracking-tight">Training Dataset</h2>
        <p className="text-slate-400">Multi-modal dataset combining environmental imagery with pollutant telemetry</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {DATASET_STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="p-5 bg-[#0f111a]/80 rounded-2xl border border-indigo-500/15 backdrop-blur-sm hover:border-indigo-500/30 transition-all">
              <div className="flex items-center gap-2 mb-2">
                <Icon className="w-4 h-4 text-indigo-400" />
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{stat.label}</span>
              </div>
              <p className="text-2xl font-black text-white">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* Class Distribution */}
      <div className="p-6 bg-[#0f111a]/80 rounded-2xl border border-white/5 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 bg-emerald-500/20 rounded-xl border border-emerald-500/30">
            <BarChart3 className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h3 className="font-bold text-white">Class Distribution</h3>
            <p className="text-xs text-slate-400">Sample count across AQI categories</p>
          </div>
        </div>

        <div className="space-y-3">
          {CLASS_DISTRIBUTION.map((cls) => (
            <div key={cls.label} className="flex items-center gap-3 group/row hover:bg-white/[0.02] p-2 rounded-lg transition-colors cursor-default">
              <span className="text-sm font-semibold text-slate-300 w-20">{cls.label}</span>
              <div className="flex-1 h-6 bg-slate-800/60 rounded-lg overflow-hidden relative">
                <div
                  className="h-full rounded-lg transition-all duration-700 flex items-center px-2"
                  style={{ width: `${(cls.count / maxCount) * 100}%`, backgroundColor: cls.color }}
                >
                  <span className="text-[10px] font-bold text-white/90 whitespace-nowrap">{cls.count}</span>
                </div>
              </div>
              <span className="text-xs font-bold text-slate-400 w-14 text-right">{cls.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Feature Statistics */}
      <div className="p-6 bg-[#0f111a]/80 rounded-2xl border border-white/5 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 bg-purple-500/20 rounded-xl border border-purple-500/30">
            <TrendingUp className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h3 className="font-bold text-white">Feature Statistics</h3>
            <p className="text-xs text-slate-400">Pollutant sensor distributions across the training set</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left text-xs text-slate-500 font-bold uppercase tracking-wider py-3 px-3">Pollutant</th>
                <th className="text-left text-xs text-slate-500 font-bold uppercase tracking-wider py-3 px-3">Unit</th>
                <th className="text-left text-xs text-slate-500 font-bold uppercase tracking-wider py-3 px-3">Range</th>
                <th className="text-left text-xs text-slate-500 font-bold uppercase tracking-wider py-3 px-3">Mean</th>
                <th className="text-left text-xs text-slate-500 font-bold uppercase tracking-wider py-3 px-3">Std Dev</th>
              </tr>
            </thead>
            <tbody>
              {FEATURE_DETAILS.map((f) => (
                <tr key={f.name} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-3 font-bold text-slate-200">{f.name}</td>
                  <td className="py-3 px-3 text-slate-400 font-mono text-xs">{f.unit}</td>
                  <td className="py-3 px-3 text-slate-300 font-mono text-xs">{f.range}</td>
                  <td className="py-3 px-3 text-indigo-400 font-mono font-bold text-xs">{f.mean}</td>
                  <td className="py-3 px-3 text-slate-400 font-mono text-xs">±{f.std}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Train/Val/Test Split */}
      <div className="p-6 bg-[#0f111a]/80 rounded-2xl border border-white/5 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 bg-indigo-500/20 rounded-xl border border-indigo-500/30">
            <Database className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h3 className="font-bold text-white">Data Split</h3>
            <p className="text-xs text-slate-400">Train / Validation / Test partition</p>
          </div>
        </div>

        {/* Visual bar */}
        <div className="flex h-8 rounded-xl overflow-hidden mb-4">
          {SPLIT_INFO.map((s) => {
            const bgColors: Record<string, string> = { indigo: 'rgba(99,102,241,0.3)', purple: 'rgba(168,85,247,0.3)', pink: 'rgba(236,72,153,0.3)' };
            const textColors: Record<string, string> = { indigo: '#a5b4fc', purple: '#c4b5fd', pink: '#f9a8d4' };
            return (
              <div
                key={s.label}
                className="flex items-center justify-center border-r border-black/20 last:border-r-0"
                style={{ width: `${s.pct}%`, backgroundColor: bgColors[s.color] }}
              >
                <span className="text-xs font-bold" style={{ color: textColors[s.color] }}>{s.pct}%</span>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-3 gap-3">
          {SPLIT_INFO.map((s) => (
            <div key={s.label} className="p-3 bg-[#0a0c10]/60 rounded-xl border border-white/5 text-center">
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{s.label}</p>
              <p className="text-lg font-black text-white mt-1">{s.samples.toLocaleString()}</p>
              <p className="text-xs text-slate-500">{s.pct}% of dataset</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-start gap-3 p-4 bg-indigo-500/5 rounded-xl border border-indigo-500/15">
        <Info className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-slate-400 leading-relaxed">
          Each sample consists of a <span className="text-slate-200 font-semibold">224×224 environmental image</span> paired with a <span className="text-slate-200 font-semibold">24-hour × 5-feature pollutant time-series</span>. 
          Images were sourced from urban monitoring cameras and satellite feeds. Stratified splitting preserves class ratios.
        </p>
      </div>
    </div>
  );
};
