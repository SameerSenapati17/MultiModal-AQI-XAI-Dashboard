import { useState } from 'react';
import { AQIPrediction } from './AQIPrediction';
import { GradCAM } from './GradCAM';
import { PredictionResult } from '../types';
import { ShieldAlert } from 'lucide-react';

interface CompareModeProps {
  onError: (msg: string, details?: string) => void;
}

export const CompareMode = ({ onError }: CompareModeProps) => {
  const [resultA, setResultA] = useState<PredictionResult | null>(null);
  const [resultB, setResultB] = useState<PredictionResult | null>(null);
  const [showExplainA, setShowExplainA] = useState(false);
  const [showExplainB, setShowExplainB] = useState(false);

  return (
    <div className="space-y-8 animate-fade-in w-full max-w-[1400px] mx-auto pb-20">
      <div className="space-y-2 mb-10">
        <h2 className="text-3xl font-bold text-white tracking-tight">Compare Environments</h2>
        <p className="text-slate-400">Upload two different scenes to perform differential diagnostic simulation.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-10 xl:gap-16">
        
        {/* ================= COLUMN A ================= */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-indigo-500/20 pb-3">
            <h3 className="font-black text-xl text-indigo-400 tracking-wider">SCENE A</h3>
          </div>
          
          <AQIPrediction onPredictionComplete={setResultA} onError={onError} />

          {resultA && (
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 backdrop-blur-xl bg-indigo-500/10 rounded-2xl border border-indigo-500/20 shadow-lg">
                <div className="flex items-center gap-3">
                  <ShieldAlert className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-semibold text-slate-200">Explainability (A)</h3>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={showExplainA} onChange={(e) => setShowExplainA(e.target.checked)} />
                  <div className="w-11 h-6 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-500 shadow-inner"></div>
                </label>
              </div>

              {showExplainA && (
                <div className="animate-fade-in">
                  <GradCAM prediction={resultA} onError={onError} />
                </div>
              )}
            </div>
          )}
        </div>

        {/* ================= COLUMN B ================= */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-purple-500/20 pb-3">
            <h3 className="font-black text-xl text-purple-400 tracking-wider">SCENE B</h3>
          </div>

          <AQIPrediction onPredictionComplete={setResultB} onError={onError} />

          {resultB && (
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 backdrop-blur-xl bg-purple-500/10 rounded-2xl border border-purple-500/20 shadow-lg">
                <div className="flex items-center gap-3">
                  <ShieldAlert className="w-5 h-5 text-purple-400" />
                  <h3 className="font-semibold text-slate-200">Explainability (B)</h3>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" checked={showExplainB} onChange={(e) => setShowExplainB(e.target.checked)} />
                  <div className="w-11 h-6 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500 shadow-inner"></div>
                </label>
              </div>

              {showExplainB && (
                <div className="animate-fade-in">
                  <GradCAM prediction={resultB} onError={onError} />
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
