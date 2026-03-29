import { History, Trash2 } from 'lucide-react';
import { PredictionResult } from '../types';
import { getAQIClassInfo } from '../utils/aqiConfig';

interface PredictionHistoryProps {
  predictions: PredictionResult[];
  onClear: () => void;
}

export const PredictionHistory = ({ predictions, onClear }: PredictionHistoryProps) => {
  if (predictions.length === 0) {
    return (
      <div className="h-full flex flex-col pt-8 px-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-indigo-500/20 rounded-xl border border-indigo-500/20">
            <History className="w-5 h-5 text-indigo-400" />
          </div>
          <h3 className="text-xl font-bold text-white tracking-tight">Timeline</h3>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
          <div className="w-16 h-16 mb-4 rounded-full bg-[#1a1d24] flex items-center justify-center border border-white/5 shadow-inner">
            <History className="w-6 h-6 text-slate-600" />
          </div>
          <p className="text-slate-400 text-sm font-medium">
            No analysis history yet.<br/>Upload an environment to begin.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col pt-8 px-6 pb-6">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/20 rounded-xl border border-indigo-500/20 shadow-inner">
            <History className="w-5 h-5 text-indigo-400" />
          </div>
          <h3 className="text-xl font-bold text-white tracking-tight">Timeline</h3>
        </div>
        <button
          onClick={onClear}
          className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all"
          title="Clear timeline"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-4 overflow-y-auto flex-1 pr-2 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
        {predictions.map((prediction) => {
          const aqiInfo = getAQIClassInfo(prediction.aqi_class);
          return (
            <div
              key={prediction.id}
              className="p-4 bg-[#1a1d24]/80 rounded-2xl border border-white/5 hover:border-indigo-500/30 transition-all group shadow-sm flex flex-col"
            >
              {prediction.imageUrl && (
                <div className="relative w-full h-28 rounded-xl overflow-hidden mb-3 border border-white/5">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10"></div>
                  <img
                    src={prediction.imageUrl}
                    alt="Environment"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute bottom-2 left-2 z-20">
                    <span className={`px-2 py-0.5 ${aqiInfo.bgColor} ${aqiInfo.textColor} rounded-md text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm`}>
                      {prediction.aqi_class}
                    </span>
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between mt-auto">
                <span className="text-xs text-slate-500 font-medium">
                  {prediction.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span className="text-xs text-slate-300 font-semibold flex items-center gap-1 bg-white/5 px-2 py-1 rounded-md">
                  Conf: {prediction.confidence.toFixed(1)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
