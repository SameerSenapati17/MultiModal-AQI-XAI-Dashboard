import { Clock, Zap, TrendingDown } from 'lucide-react';
import { TemporalInsight } from '../types';

interface TemporalInsightsProps {
  insights?: TemporalInsight[];
}

export const TemporalInsights = ({ insights }: TemporalInsightsProps) => {
  if (!insights || insights.length === 0) return null;

  return (
    <div className="p-6 bg-gradient-to-br from-[#1a1d24]/80 to-[#12141a]/80 backdrop-blur-sm rounded-2xl border border-violet-500/20 shadow-inner relative overflow-hidden group transition-all duration-500 hover:border-violet-500/40">
      <div className="absolute top-0 right-0 w-40 h-40 bg-violet-500/5 rounded-full blur-[60px] -mr-10 -mt-10 pointer-events-none" />
      
      <div className="flex items-center gap-3 mb-5 relative">
        <div className="p-2.5 bg-violet-500/20 rounded-xl border border-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.15)]">
          <Clock className="w-5 h-5 text-violet-400" />
        </div>
        <div>
          <h3 className="font-bold text-white tracking-tight">Temporal Explanation</h3>
          <p className="text-xs text-slate-400 mt-0.5">Key events in the LSTM forecast trajectory</p>
        </div>
        <span className="ml-auto text-[10px] font-bold px-2 py-1 bg-violet-500/10 border border-violet-500/20 text-violet-400 rounded uppercase tracking-wider hidden sm:block">
          LSTM
        </span>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-[19px] top-2 bottom-2 w-[2px] bg-gradient-to-b from-violet-500/40 via-violet-500/20 to-transparent" />
        
        <div className="space-y-4">
          {insights.map((insight, idx) => (
            <div
              key={idx}
              className="flex items-start gap-4 relative group/item"
            >
              {/* Timeline dot */}
              <div className={`relative z-10 flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                insight.type === 'spike' 
                  ? 'bg-rose-500/20 border-rose-500/40' 
                  : 'bg-emerald-500/20 border-emerald-500/40'
              } transition-all duration-300 group-hover/item:scale-110`}>
                {insight.type === 'spike' ? (
                  <Zap className="w-4 h-4 text-rose-400" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-emerald-400" />
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 pb-2">
                <div className="flex items-center gap-2 mb-1">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    insight.type === 'spike' 
                      ? 'bg-rose-500/15 text-rose-400 border border-rose-500/20' 
                      : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                  }`}>
                    +{insight.hour}h
                  </span>
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                    {insight.type}
                  </span>
                </div>
                <p className="text-sm text-slate-300 font-medium">{insight.text}</p>
                <p className="text-xs text-slate-500 mt-0.5">{insight.pollutant} — {insight.type === 'spike' ? 'Rapid acceleration detected' : 'Convergence to stable level'}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
