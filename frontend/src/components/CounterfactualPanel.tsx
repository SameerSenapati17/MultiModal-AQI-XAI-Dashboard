import { ArrowDown, ArrowUp, Lightbulb } from 'lucide-react';
import { CounterfactualItem } from '../types';

interface CounterfactualPanelProps {
  counterfactuals?: CounterfactualItem[];
}

export const CounterfactualPanel = ({ counterfactuals }: CounterfactualPanelProps) => {
  if (!counterfactuals || counterfactuals.length === 0) return null;

  return (
    <div className="p-6 bg-gradient-to-br from-[#1a1d24]/80 to-[#12141a]/80 backdrop-blur-sm rounded-2xl border border-amber-500/20 shadow-inner relative overflow-hidden group transition-all duration-500 hover:border-amber-500/40">
      <div className="absolute top-0 right-0 w-40 h-40 bg-amber-500/5 rounded-full blur-[60px] -mr-10 -mt-10 pointer-events-none" />
      
      <div className="flex items-center gap-3 mb-5 relative">
        <div className="p-2.5 bg-amber-500/20 rounded-xl border border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.15)]">
          <Lightbulb className="w-5 h-5 text-amber-400" />
        </div>
        <div>
          <h3 className="font-bold text-white tracking-tight">Counterfactual What-If Analysis</h3>
          <p className="text-xs text-slate-400 mt-0.5">What changes would shift the AQI result?</p>
        </div>
        <span className="ml-auto text-[10px] font-bold px-2 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded uppercase tracking-wider hidden sm:block">
          CAUSAL AI
        </span>
      </div>

      <div className="space-y-3 relative">
        {counterfactuals.map((cf, idx) => (
          <div
            key={idx}
            className="flex items-start gap-3 p-3.5 bg-[#0f111a]/60 rounded-xl border border-white/5 hover:border-amber-500/20 transition-all duration-300 group/item cursor-default"
          >
            <div className={`p-1.5 rounded-lg mt-0.5 ${cf.direction === 'decrease' ? 'bg-emerald-500/20' : 'bg-rose-500/20'}`}>
              {cf.direction === 'decrease' ? (
                <ArrowDown className="w-4 h-4 text-emerald-400" />
              ) : (
                <ArrowUp className="w-4 h-4 text-rose-400" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-slate-200 font-medium leading-relaxed">{cf.text}</p>
              <div className="flex items-center gap-3 mt-2">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  cf.direction === 'decrease' 
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' 
                    : 'bg-rose-500/15 text-rose-400 border border-rose-500/20'
                }`}>
                  {cf.pollutant} {cf.direction === 'decrease' ? '↓' : '↑'} {cf.change_pct}%
                </span>
                <span className="text-[10px] text-slate-500">
                  Impact: <span className="text-slate-300 font-semibold">{cf.aqi_impact} pts</span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
