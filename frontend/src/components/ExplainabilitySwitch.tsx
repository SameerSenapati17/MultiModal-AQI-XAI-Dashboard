import { Eye, BarChart3, Grid3X3 } from 'lucide-react';
import { applyJetColormap } from '../utils/colormap';
import { LimeData } from '../types';

type ExplainMode = 'gradcam' | 'shap' | 'lime';

interface ExplainabilitySwitchProps {
  mode: ExplainMode;
  onModeChange: (mode: ExplainMode) => void;
}

export const ExplainabilitySwitch = ({ mode, onModeChange }: ExplainabilitySwitchProps) => {
  const modes: { key: ExplainMode; label: string; icon: typeof Eye; description: string }[] = [
    { key: 'gradcam', label: 'Grad-CAM', icon: Eye, description: 'CNN attention heatmap' },
    { key: 'shap', label: 'SHAP', icon: BarChart3, description: 'Feature importance waterfall' },
    { key: 'lime', label: 'LIME', icon: Grid3X3, description: 'Superpixel occlusion sensitivity' },
  ];

  return (
    <div className="flex items-center gap-1 p-1 bg-[#0f111a]/80 rounded-xl border border-white/5">
      {modes.map((m) => {
        const Icon = m.icon;
        const isActive = mode === m.key;
        return (
          <button
            key={m.key}
            onClick={() => onModeChange(m.key)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all duration-300 ${
              isActive
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30 shadow-[0_0_10px_rgba(168,85,247,0.15)]'
                : 'text-slate-500 hover:text-slate-300 hover:bg-white/5 border border-transparent'
            }`}
            title={m.description}
          >
            <Icon className="w-4 h-4" />
            {m.label}
          </button>
        );
      })}
    </div>
  );
};

// LIME Visualization Component
interface LimeVisualizationProps {
  limeData?: LimeData;
  imageUrl?: string;
}

export const LimeVisualization = ({ limeData, imageUrl }: LimeVisualizationProps) => {
  if (!limeData || !limeData.grid || limeData.grid.length === 0) return null;

  const grid = limeData.grid;
  const gridSize = limeData.grid_size;

  return (
    <div className="relative rounded-2xl overflow-hidden border border-purple-500/30 shadow-[0_0_30px_rgba(168,85,247,0.15)] bg-[#0a0c10]">
      {/* Background Image */}
      {imageUrl && (
        <img
          src={imageUrl}
          alt="LIME base"
          className="w-full h-auto object-contain block"
          style={{ maxHeight: '400px' }}
        />
      )}
      
      {/* Grid Overlay */}
      <div
        className="absolute inset-0"
        style={{
          display: 'grid',
          gridTemplateRows: `repeat(${gridSize}, 1fr)`,
          gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
        }}
      >
        {grid.map((row, ri) =>
          row.map((value, ci) => {
            const opacity = value * 0.7;
            const [r, g, b] = applyJetColormap(value);
            return (
              <div
                key={`${ri}-${ci}`}
                className="border border-white/[0.08] transition-opacity duration-300 hover:border-white/30 cursor-crosshair relative group/cell"
                style={{
                  backgroundColor: `rgba(${r}, ${g}, ${b}, ${opacity})`,
                }}
                title={`Importance: ${(value * 100).toFixed(1)}%`}
              >
                {/* Tooltip on hover */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover/cell:opacity-100 transition-opacity">
                  <span className="text-[9px] font-bold text-white bg-black/60 px-1.5 py-0.5 rounded backdrop-blur-sm">
                    {(value * 100).toFixed(0)}%
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Badge */}
      <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 text-xs font-bold text-white flex items-center gap-2 z-20 shadow-lg">
        <Grid3X3 className="w-4 h-4 text-green-400" />
        LIME Occlusion Map
      </div>
    </div>
  );
};
