import { Sliders, RefreshCcw } from 'lucide-react';
import { useState } from 'react';

interface ScenarioSimulatorProps {
  onSimulate: (pm25Mod: number, pm10Mod: number, no2Mod: number, coMod: number, so2Mod: number) => void;
  isLoading: boolean;
  disabled: boolean;
}

const POLLUTANTS = [
  { key: 'pm25', label: 'PM2.5', color: 'indigo' },
  { key: 'pm10', label: 'PM10', color: 'purple' },
  { key: 'no2',  label: 'NO₂', color: 'pink' },
  { key: 'co',   label: 'CO', color: 'sky' },
  { key: 'so2',  label: 'SO₂', color: 'emerald' },
];

export const ScenarioSimulator = ({ onSimulate, isLoading, disabled }: ScenarioSimulatorProps) => {
  const [values, setValues] = useState<Record<string, number>>({
    pm25: 0, pm10: 0, no2: 0, co: 0, so2: 0,
  });

  const handleApply = () => {
    onSimulate(values.pm25, values.pm10, values.no2, values.co, values.so2);
  };

  const handleReset = () => {
    const zeroed = { pm25: 0, pm10: 0, no2: 0, co: 0, so2: 0 };
    setValues(zeroed);
    onSimulate(0, 0, 0, 0, 0);
  };

  const updateValue = (key: string, val: number) => {
    setValues(prev => ({ ...prev, [key]: val }));
  };

  const allZero = Object.values(values).every(v => v === 0);

  return (
    <div className="p-6 bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 shadow-inner mt-6 animate-fade-in relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-32 bg-indigo-500/5 rounded-full blur-[80px] -mr-16 -mt-16 pointer-events-none" />
      
      <div className="flex items-center justify-between mb-6 relative">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/20 rounded-xl border border-indigo-500/30">
            <Sliders className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-200">Counterfactual What-If Simulator</h3>
            <p className="text-xs text-slate-400 font-medium">Test predictive resilience against metric shifts</p>
          </div>
        </div>
        
        <button 
          onClick={handleReset}
          disabled={disabled || isLoading || allZero}
          className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50"
          title="Reset Simulation"
        >
          <RefreshCcw className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-5 relative">
        {POLLUTANTS.map(({ key, label }) => {
          const val = values[key];
          return (
            <div key={key} className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-semibold text-slate-300">{label} Modification</label>
                <span className={`text-xs font-bold px-2 py-1 rounded bg-slate-800 ${val > 0 ? 'text-rose-400' : val < 0 ? 'text-emerald-400' : 'text-slate-400'}`}>
                  {val > 0 ? '+' : ''}{val}%
                </span>
              </div>
              <input
                type="range"
                min="-50"
                max="50"
                step="5"
                value={val}
                onChange={(e) => updateValue(key, parseInt(e.target.value))}
                disabled={disabled}
                className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
              />
            </div>
          );
        })}

        <button
          onClick={handleApply}
          disabled={disabled || isLoading}
          className="w-full py-3 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/30 rounded-xl font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-indigo-300/30 border-t-indigo-300 rounded-full animate-spin" />
          ) : null}
          {isLoading ? 'Running Alternate Scenario...' : 'Run Scenario Simulation'}
        </button>
      </div>
    </div>
  );
};
