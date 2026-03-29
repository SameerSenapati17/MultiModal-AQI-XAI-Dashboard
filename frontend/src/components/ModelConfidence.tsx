import { Cpu, GitMerge, Eye, BarChart } from 'lucide-react';
import { BranchConfidence } from '../types';

interface ModelConfidenceProps {
  branchConfidence?: BranchConfidence;
}

export const ModelConfidence = ({ branchConfidence }: ModelConfidenceProps) => {
  if (!branchConfidence) return null;

  const bc = branchConfidence;

  const agreementColor = bc.model_agreement > 80 
    ? 'text-emerald-400' 
    : bc.model_agreement > 50 
    ? 'text-amber-400' 
    : 'text-rose-400';

  const agreementBg = bc.model_agreement > 80 
    ? 'bg-emerald-500/15 border-emerald-500/30' 
    : bc.model_agreement > 50 
    ? 'bg-amber-500/15 border-amber-500/30' 
    : 'bg-rose-500/15 border-rose-500/30';

  return (
    <div className="p-6 bg-gradient-to-br from-[#1a1d24]/80 to-[#12141a]/80 backdrop-blur-sm rounded-2xl border border-emerald-500/20 shadow-inner relative overflow-hidden group transition-all duration-500 hover:border-emerald-500/40">
      <div className="absolute bottom-0 left-0 w-40 h-40 bg-emerald-500/5 rounded-full blur-[60px] -ml-10 -mb-10 pointer-events-none" />

      <div className="flex items-center gap-3 mb-5 relative">
        <div className="p-2.5 bg-emerald-500/20 rounded-xl border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
          <Cpu className="w-5 h-5 text-emerald-400" />
        </div>
        <div>
          <h3 className="font-bold text-white tracking-tight">Model Confidence Breakdown</h3>
          <p className="text-xs text-slate-400 mt-0.5">Per-branch confidence and inter-model agreement</p>
        </div>
      </div>

      {/* Branch Confidence Bars */}
      <div className="space-y-4 mb-5 relative">
        {/* CNN Branch */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-semibold text-slate-300">CNN (Image)</span>
              <span className="text-[10px] px-1.5 py-0.5 bg-purple-500/10 text-purple-400 rounded font-bold border border-purple-500/20">
                {bc.cnn_predicted_class}
              </span>
            </div>
            <span className="text-sm font-black text-purple-400">{bc.cnn_contribution_pct.toFixed(0)}%</span>
          </div>
          <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-600 to-purple-400 rounded-full transition-all duration-700"
              style={{ width: `${bc.cnn_contribution_pct}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Raw confidence: {bc.cnn_confidence.toFixed(1)}%</p>
        </div>

        {/* LSTM Branch */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <BarChart className="w-4 h-4 text-indigo-400" />
              <span className="text-sm font-semibold text-slate-300">LSTM (Time-Series)</span>
              <span className="text-[10px] px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 rounded font-bold border border-indigo-500/20">
                {bc.lstm_predicted_class}
              </span>
            </div>
            <span className="text-sm font-black text-indigo-400">{bc.lstm_contribution_pct.toFixed(0)}%</span>
          </div>
          <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full transition-all duration-700"
              style={{ width: `${bc.lstm_contribution_pct}%` }}
            />
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Raw confidence: {bc.lstm_confidence.toFixed(1)}%</p>
        </div>
      </div>

      {/* Model Agreement */}
      <div className={`p-4 rounded-xl border ${agreementBg} transition-all duration-500`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GitMerge className={`w-5 h-5 ${agreementColor}`} />
            <div>
              <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Multi-Model Agreement</p>
              <p className="text-xs text-slate-500 mt-0.5">CNN vs LSTM vs Fusion consensus</p>
            </div>
          </div>
          <div className="text-right">
            <p className={`text-3xl font-black ${agreementColor}`}>{bc.model_agreement.toFixed(0)}%</p>
          </div>
        </div>
        <div className="mt-3 w-full h-2 bg-slate-800/50 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              bc.model_agreement > 80 ? 'bg-emerald-500' : bc.model_agreement > 50 ? 'bg-amber-500' : 'bg-rose-500'
            }`}
            style={{ width: `${bc.model_agreement}%` }}
          />
        </div>
      </div>

      {/* Fusion Result */}
      <div className="mt-4 flex items-center justify-between p-3 bg-[#0f111a]/60 rounded-xl border border-white/5">
        <span className="text-xs text-slate-400 font-semibold">Fusion Prediction</span>
        <div className="flex items-center gap-2">
          <span className="text-sm font-black text-white">{bc.fusion_predicted_class}</span>
          <span className="text-xs text-emerald-400 font-bold">({bc.fusion_confidence.toFixed(1)}%)</span>
        </div>
      </div>
    </div>
  );
};
