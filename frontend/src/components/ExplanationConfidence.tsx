import { ShieldCheck } from 'lucide-react';
import { ExplanationConfidenceData } from '../types';

interface ExplanationConfidenceProps {
  confidence?: ExplanationConfidenceData;
}

export const ExplanationConfidence = ({ confidence }: ExplanationConfidenceProps) => {
  if (!confidence) return null;

  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (confidence.overall / 100) * circumference;

  const gradeColor = confidence.grade === 'High' 
    ? 'text-emerald-400' 
    : confidence.grade === 'Medium' 
    ? 'text-amber-400' 
    : 'text-rose-400';

  const strokeColor = confidence.grade === 'High' 
    ? '#10b981' 
    : confidence.grade === 'Medium' 
    ? '#f59e0b' 
    : '#ef4444';

  return (
    <div className="p-5 bg-gradient-to-br from-[#1a1d24]/80 to-[#12141a]/80 backdrop-blur-sm rounded-2xl border border-cyan-500/20 shadow-inner relative overflow-hidden group transition-all duration-500 hover:border-cyan-500/40">
      <div className="absolute top-0 left-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-[50px] -ml-8 -mt-8 pointer-events-none" />
      
      <div className="flex items-center gap-3 mb-4 relative">
        <div className="p-2 bg-cyan-500/20 rounded-xl border border-cyan-500/30">
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
        </div>
        <div>
          <h3 className="font-bold text-white text-sm tracking-tight">Explanation Reliability</h3>
          <p className="text-[10px] text-slate-400">Trustworthiness of AI explanations</p>
        </div>
      </div>

      <div className="flex items-center gap-6 relative">
        {/* Circular Gauge */}
        <div className="relative flex-shrink-0">
          <svg width="110" height="110" viewBox="0 0 110 110" className="transform -rotate-90">
            <circle
              cx="55" cy="55" r={radius}
              stroke="#1e293b"
              strokeWidth="8"
              fill="none"
            />
            <circle
              cx="55" cy="55" r={radius}
              stroke={strokeColor}
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000 ease-out"
              style={{ filter: `drop-shadow(0 0 6px ${strokeColor}40)` }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-2xl font-black ${gradeColor}`}>{confidence.overall.toFixed(0)}%</span>
            <span className={`text-[10px] font-bold ${gradeColor} uppercase`}>{confidence.grade}</span>
          </div>
        </div>

        {/* Breakdown */}
        <div className="flex-1 space-y-3">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400 font-medium">Grad-CAM Sharpness</span>
              <span className="text-slate-300 font-bold">{confidence.gradcam_sharpness.toFixed(0)}/50</span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-purple-500 rounded-full transition-all duration-700"
                style={{ width: `${(confidence.gradcam_sharpness / 50) * 100}%` }}
              />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400 font-medium">SHAP Consistency</span>
              <span className="text-slate-300 font-bold">{confidence.shap_consistency.toFixed(0)}/50</span>
            </div>
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-500 rounded-full transition-all duration-700"
                style={{ width: `${(confidence.shap_consistency / 50) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
