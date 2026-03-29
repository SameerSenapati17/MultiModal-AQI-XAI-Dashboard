import { MapPin } from 'lucide-react';
import { RegionContribution } from '../types';

interface RegionAnalysisProps {
  regions?: RegionContribution[];
}

const getIntensityColor = (pct: number): string => {
  if (pct > 25) return 'bg-rose-500/60 border-rose-400/40';
  if (pct > 15) return 'bg-amber-500/50 border-amber-400/30';
  if (pct > 8) return 'bg-indigo-500/40 border-indigo-400/30';
  return 'bg-slate-700/30 border-slate-600/20';
};

const getTextColor = (pct: number): string => {
  if (pct > 25) return 'text-rose-300';
  if (pct > 15) return 'text-amber-300';
  if (pct > 8) return 'text-indigo-300';
  return 'text-slate-400';
};

export const RegionAnalysis = ({ regions }: RegionAnalysisProps) => {
  if (!regions || regions.length === 0) return null;

  // Reconstruct 3x3 grid from sorted list
  const grid: (RegionContribution | null)[][] = Array.from({ length: 3 }, () => Array(3).fill(null));
  regions.forEach(r => {
    if (r.row >= 0 && r.row < 3 && r.col >= 0 && r.col < 3) {
      grid[r.row][r.col] = r;
    }
  });

  // Top 3 contributors for the summary
  const topRegions = [...regions].sort((a, b) => b.percentage - a.percentage).slice(0, 3);

  return (
    <div className="p-6 bg-gradient-to-br from-[#1a1d24]/80 to-[#12141a]/80 backdrop-blur-sm rounded-2xl border border-teal-500/20 shadow-inner relative overflow-hidden group transition-all duration-500 hover:border-teal-500/40">
      <div className="absolute bottom-0 left-0 w-40 h-40 bg-teal-500/5 rounded-full blur-[60px] -ml-10 -mb-10 pointer-events-none" />
      
      <div className="flex items-center gap-3 mb-5 relative">
        <div className="p-2.5 bg-teal-500/20 rounded-xl border border-teal-500/30 shadow-[0_0_15px_rgba(20,184,166,0.15)]">
          <MapPin className="w-5 h-5 text-teal-400" />
        </div>
        <div>
          <h3 className="font-bold text-white tracking-tight">Region-Wise Contribution</h3>
          <p className="text-xs text-slate-400 mt-0.5">Spatial analysis of CNN attention distribution</p>
        </div>
        <span className="ml-auto text-[10px] font-bold px-2 py-1 bg-teal-500/10 border border-teal-500/20 text-teal-400 rounded uppercase tracking-wider hidden sm:block">
          SPATIAL
        </span>
      </div>

      {/* 3x3 Grid Visualization */}
      <div className="grid grid-cols-3 gap-1.5 mb-5 relative">
        {grid.map((row, ri) =>
          row.map((region, ci) => {
            if (!region) return <div key={`${ri}-${ci}`} className="aspect-square bg-slate-800/30 rounded-lg" />;
            return (
              <div
                key={`${ri}-${ci}`}
                className={`aspect-square rounded-lg border ${getIntensityColor(region.percentage)} flex flex-col items-center justify-center p-2 transition-all duration-300 hover:scale-105 cursor-default group/cell`}
                title={`${region.semantic_tag}: ${region.percentage}%`}
              >
                <span className={`text-lg font-black ${getTextColor(region.percentage)}`}>
                  {region.percentage}%
                </span>
                <span className="text-[8px] text-slate-400 text-center leading-tight mt-1 opacity-0 group-hover/cell:opacity-100 transition-opacity">
                  {region.semantic_tag}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* Top Contributors Summary */}
      <div className="space-y-2 pt-4 border-t border-white/5">
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Top Contributors</p>
        {topRegions.map((r, i) => (
          <div key={i} className="flex items-center justify-between text-sm">
            <span className="text-slate-300 font-medium">{r.semantic_tag}</span>
            <div className="flex items-center gap-2">
              <div className="w-20 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-teal-500 rounded-full transition-all duration-700"
                  style={{ width: `${Math.min(100, r.percentage * 2.5)}%` }}
                />
              </div>
              <span className={`font-bold text-xs ${getTextColor(r.percentage)}`}>{r.percentage}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
