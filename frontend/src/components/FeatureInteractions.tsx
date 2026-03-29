import { Link2 } from 'lucide-react';
import { FeatureInteraction } from '../types';

interface FeatureInteractionsProps {
  interactions?: FeatureInteraction[];
}

const getRelationshipColor = (rel: string) => {
  if (rel === 'synergistic') return { bg: 'bg-rose-500/15', text: 'text-rose-400', border: 'border-rose-500/20', bar: 'bg-rose-500' };
  if (rel === 'antagonistic') return { bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/20', bar: 'bg-emerald-500' };
  return { bg: 'bg-slate-500/15', text: 'text-slate-400', border: 'border-slate-500/20', bar: 'bg-slate-500' };
};

export const FeatureInteractions = ({ interactions }: FeatureInteractionsProps) => {
  if (!interactions || interactions.length === 0) return null;

  // Show top 5 interactions
  const topInteractions = interactions.slice(0, 5);
  const maxImpact = Math.max(...topInteractions.map(i => i.impact_score), 1);

  return (
    <div className="p-6 bg-gradient-to-br from-[#1a1d24]/80 to-[#12141a]/80 backdrop-blur-sm rounded-2xl border border-pink-500/20 shadow-inner relative overflow-hidden group transition-all duration-500 hover:border-pink-500/40">
      <div className="absolute bottom-0 right-0 w-40 h-40 bg-pink-500/5 rounded-full blur-[60px] -mr-10 -mb-10 pointer-events-none" />
      
      <div className="flex items-center gap-3 mb-5 relative">
        <div className="p-2.5 bg-pink-500/20 rounded-xl border border-pink-500/30 shadow-[0_0_15px_rgba(236,72,153,0.15)]">
          <Link2 className="w-5 h-5 text-pink-400" />
        </div>
        <div>
          <h3 className="font-bold text-white tracking-tight">Feature Interaction Analysis</h3>
          <p className="text-xs text-slate-400 mt-0.5">Pairwise pollutant co-movement and combined impact</p>
        </div>
        <span className="ml-auto text-[10px] font-bold px-2 py-1 bg-pink-500/10 border border-pink-500/20 text-pink-400 rounded uppercase tracking-wider hidden sm:block">
          PAIRWISE
        </span>
      </div>

      {/* Dominant Pair Highlight */}
      {topInteractions.length > 0 && (
        <div className="p-4 bg-[#0f111a]/60 rounded-xl border border-pink-500/15 mb-5">
          <p className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-2">Dominant Interaction</p>
          <p className="text-lg font-black text-white">
            <span className="text-pink-400">{topInteractions[0].pollutant_a}</span>
            {' × '}
            <span className="text-pink-400">{topInteractions[0].pollutant_b}</span>
          </p>
          <p className="text-sm text-slate-400 mt-1">
            {Math.abs(topInteractions[0].correlation * 100).toFixed(0)}% correlated — 
            <span className={getRelationshipColor(topInteractions[0].relationship).text}>
              {' '}{topInteractions[0].relationship}
            </span>
          </p>
        </div>
      )}

      {/* Interaction List */}
      <div className="space-y-3">
        {topInteractions.map((item, idx) => {
          const colors = getRelationshipColor(item.relationship);
          const barWidth = (item.impact_score / maxImpact) * 100;
          
          return (
            <div key={idx} className="flex items-center gap-3 group/row hover:bg-white/[0.02] p-2 rounded-lg transition-colors cursor-default">
              <div className="w-28 flex-shrink-0">
                <span className="text-xs font-bold text-slate-300">
                  {item.pollutant_a} × {item.pollutant_b}
                </span>
              </div>
              
              <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full ${colors.bar} rounded-full transition-all duration-700`}
                  style={{ width: `${Math.max(4, barWidth)}%` }}
                />
              </div>
              
              <div className="flex items-center gap-2 w-24 justify-end">
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${colors.bg} ${colors.text} border ${colors.border}`}>
                  {item.relationship === 'synergistic' ? '⬆' : item.relationship === 'antagonistic' ? '⬇' : '—'}
                </span>
                <span className="text-xs font-mono text-slate-400">{item.correlation > 0 ? '+' : ''}{(item.correlation * 100).toFixed(0)}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
