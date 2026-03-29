import { useState, useRef, useEffect } from 'react';
import { Brain, Download, Layers, Zap } from 'lucide-react';
import { applyJetColormap, normalizeHeatmap } from '../utils/colormap';
import { PredictionResult } from '../types';
import { FeatureWaterfall } from './FeatureWaterfall';
import { RegionAnalysis } from './RegionAnalysis';
import { ExplanationConfidence } from './ExplanationConfidence';
import { ExplainabilitySwitch, LimeVisualization } from './ExplainabilitySwitch';

type ExplainMode = 'gradcam' | 'shap' | 'lime';

interface GradCAMProps {
  prediction: PredictionResult;
  onError: (message: string, details?: string) => void;
}

export const GradCAM = ({ prediction, onError }: GradCAMProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [heatmapData, setHeatmapData] = useState<number[][] | null>(null);
  const [opacity, setOpacity] = useState(0.6);
  const [explainMode, setExplainMode] = useState<ExplainMode>('gradcam');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setHeatmapData(null);
  }, [prediction.id]);

  const handleGenerateHeatmap = async () => {
    if (!prediction.imageFile) {
      onError('No Image', 'Prediction data is missing the original image');
      return;
    }

    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('image', prediction.imageFile);

      const response = await fetch('http://localhost:8000/explain', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      if (data.heatmap && Array.isArray(data.heatmap)) {
        setHeatmapData(data.heatmap);
        
        if (data.region_contributions) {
          prediction.region_contributions = data.region_contributions;
        }
        if (data.lime_data) {
          prediction.lime_data = data.lime_data;
        }
        
        // Compute explanation confidence
        if (data.heatmap && prediction.feature_importance) {
          const heatFlat = data.heatmap.flat();
          const heatSum = heatFlat.reduce((a: number, b: number) => a + b, 0) || 1;
          const normalized = heatFlat.map((v: number) => v / heatSum);
          const entropy = -normalized.reduce((s: number, p: number) => s + (p > 0 ? p * Math.log(p) : 0), 0);
          const maxEntropy = Math.log(heatFlat.length);
          const gradcamSharpness = Math.max(0, 50 * (1 - entropy / maxEntropy));
          
          const impAbs = prediction.feature_importance.map(Math.abs);
          const meanImp = impAbs.reduce((a, b) => a + b, 0) / impAbs.length || 1;
          const stdImp = Math.sqrt(impAbs.reduce((s, v) => s + (v - meanImp) ** 2, 0) / impAbs.length);
          const cv = stdImp / meanImp;
          const shapScore = Math.min(50, cv * 25);
          
          const overall = Math.max(15, Math.min(98, Math.round(gradcamSharpness + shapScore)));
          
          prediction.explanation_confidence = {
            overall,
            gradcam_sharpness: Math.round(gradcamSharpness * 10) / 10,
            shap_consistency: Math.round(shapScore * 10) / 10,
            grade: overall > 75 ? 'High' : overall > 50 ? 'Medium' : 'Low',
          };
        }
      } else {
        throw new Error('Invalid heatmap data received');
      }
    } catch (error) {
      onError(
        'Heatmap Generation Failed',
        error instanceof Error ? error.message : 'Unable to connect to backend'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (explainMode !== 'gradcam' || !heatmapData || !imageRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const img = imageRef.current;

    if (!ctx) return;

    const drawHeatmap = () => {
      if (img.naturalWidth === 0) return; // Wait for real dimensions
      
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);

      const normalizedData = normalizeHeatmap(heatmapData);
      const heatmapHeight = normalizedData.length;
      const heatmapWidth = normalizedData[0].length;
      const scaleX = canvas.width / heatmapWidth;
      const scaleY = canvas.height / heatmapHeight;

      for (let i = 0; i < heatmapHeight; i++) {
        for (let j = 0; j < heatmapWidth; j++) {
          const value = normalizedData[i][j];
          if (value < 0.01) continue; // Skip near-zero values for better clarity
          
          const [r, g, b] = applyJetColormap(value);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${opacity})`;
          ctx.fillRect(
            Math.floor(j * scaleX), 
            Math.floor(i * scaleY), 
            Math.ceil(scaleX), 
            Math.ceil(scaleY)
          );
        }
      }
    };

    if (img.complete && img.naturalWidth > 0) {
      drawHeatmap();
    } else {
      img.onload = drawHeatmap;
    }
  }, [heatmapData, opacity, explainMode]);

  const handleDownload = () => {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob((blob: Blob | null) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gradcam-heatmap-${Date.now()}.png`;
      a.click();
      URL.revokeObjectURL(url);
    });
  };

  return (
    <div className="relative group backdrop-blur-2xl bg-gray-900/60 rounded-[2rem] border border-white/5 p-8 shadow-2xl overflow-hidden transition-all duration-500 hover:border-purple-500/30 hover:shadow-[0_0_40px_-10px_rgba(168,85,247,0.15)]">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/0 via-purple-500/0 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

      <div className="relative flex items-center gap-4 mb-6">
        <div className="p-3.5 bg-gradient-to-br from-purple-500/20 to-purple-600/10 rounded-2xl border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.2)]">
          <Brain className="w-6 h-6 text-purple-400" />
        </div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">AI Explainability Engine</h2>
      </div>

      <div className="space-y-6">
        <button
          onClick={handleGenerateHeatmap}
          disabled={!prediction.imageFile || isLoading || !!heatmapData}
          className="relative w-full px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] disabled:scale-100 shadow-[0_0_20px_rgba(168,85,247,0.2)] hover:shadow-[0_0_30px_rgba(168,85,247,0.4)] disabled:shadow-none overflow-hidden group/btn border border-purple-400/20 disabled:border-white/5"
        >
          {isLoading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Generating Explainability...
            </div>
          ) : heatmapData ? (
            'Explainability Generated'
          ) : (
            'Generate AI Explainability Suite'
          )}
        </button>

        {heatmapData && (
          <div className="space-y-5 animate-fade-in">
            
            {/* ─── Mode Switch + Confidence Badge ─── */}
            <div className="flex items-center justify-between flex-wrap gap-3">
              <ExplainabilitySwitch mode={explainMode} onModeChange={setExplainMode} />
              {prediction.explanation_confidence && (
                <div className={`text-xs font-bold px-3 py-1.5 rounded-lg border ${
                  prediction.explanation_confidence.grade === 'High' 
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                    : prediction.explanation_confidence.grade === 'Medium'
                    ? 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                    : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                }`}>
                  🔍 Reliability: {prediction.explanation_confidence.overall}%
                </div>
              )}
            </div>
            
            {/* ─── Mode-Specific Content ─── */}
            <div key={explainMode} className="animate-slide-in-right">
              
              {/* ═══ GRAD-CAM MODE ═══ */}
              {explainMode === 'gradcam' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
                    {/* Heatmap Canvas and Stats */}
                    <div className="space-y-4 min-w-0">
                      <div className="relative rounded-2xl overflow-hidden border border-purple-500/30 group/cam shadow-[0_0_30px_rgba(168,85,247,0.15)] bg-[#0a0c10]">
                        <img ref={imageRef} src={prediction.imageUrl} alt="Original" className="hidden" />
                        <canvas
                          ref={canvasRef}
                          className="w-full h-auto object-contain block transition-transform duration-700 ease-in-out group-hover/cam:scale-105"
                          style={{ maxHeight: '400px' }}
                        />
                        <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 text-xs font-bold text-white flex items-center gap-2 z-20 shadow-lg">
                          <Layers className="w-4 h-4 text-purple-400" />
                          CNN Attention Overlay
                        </div>
                      </div>

                      {/* New: Visual Focus Analysis Card */}
                      <div className="p-5 bg-purple-500/5 rounded-2xl border border-purple-500/10 backdrop-blur-md space-y-4">
                        <div className="flex items-center gap-3">
                          <Zap className="w-4 h-4 text-purple-400" />
                          <h4 className="text-sm font-bold text-slate-200">Visual Focus Insight</h4>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                              <span>Sharpness</span>
                              <span className="text-purple-400">{Math.round(prediction.explanation_confidence?.gradcam_sharpness || 0)}/50</span>
                            </div>
                            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-purple-600 to-purple-400 rounded-full transition-all duration-1000"
                                style={{ width: `${((prediction.explanation_confidence?.gradcam_sharpness || 0) / 50) * 100}%` }}
                              />
                            </div>
                          </div>
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Scene Coverage</span>
                            <span className="text-xl font-black text-white">
                              {(() => {
                                if (!heatmapData) return 0;
                                const flat = heatmapData.flat();
                                return Math.round((flat.filter(v => v > 0.5).length / flat.length) * 100);
                              })()}%
                            </span>
                          </div>
                        </div>

                        {prediction.region_contributions?.[0] && (
                          <div className="p-3 bg-white/[0.02] rounded-xl border border-white/5">
                            <p className="text-xs text-slate-400 leading-relaxed italic">
                              "The model identifies <span className="text-purple-300 font-bold">'{prediction.region_contributions[0].label}'</span> as the primary visual stimulant, 
                              strongly associating <span className="text-slate-200 font-semibold">'{prediction.region_contributions[0].semantic_tag}'</span> with the predicted 
                              <span className="text-white font-bold px-1.5 py-0.5 ml-1 bg-purple-500/20 rounded-md border border-purple-500/30">{prediction.aqi_class}</span> category."
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Region Analysis — Grad-CAM specific */}
                    <div className="min-w-0 h-full">
                      <RegionAnalysis regions={prediction.region_contributions} />
                    </div>
                  </div>

                  {/* Heatmap Intensity Slider */}
                  <div className="p-4 backdrop-blur-xl bg-[#0f111a]/80 rounded-xl border border-white/5 flex items-center gap-4">
                    <label className="text-sm font-semibold text-slate-300 whitespace-nowrap">Intensity</label>
                    <input
                      type="range" min="0" max="1" step="0.05" value={opacity}
                      onChange={(e) => setOpacity(parseFloat(e.target.value))}
                      className="flex-1 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                    />
                    <span className="text-xs font-mono text-purple-400 font-bold bg-purple-500/10 px-2 py-1 rounded w-12 text-center">
                      {Math.round(opacity * 100)}%
                    </span>
                  </div>
                </div>
              )}

              {/* ═══ SHAP MODE ═══ */}
              {explainMode === 'shap' && (
                <div className="space-y-5">
                  {prediction.feature_importance && (
                    <FeatureWaterfall importance={prediction.feature_importance} />
                  )}
                  <ExplanationConfidence confidence={prediction.explanation_confidence} />
                </div>
              )}

              {/* ═══ LIME MODE ═══ */}
              {explainMode === 'lime' && (
                <div className="space-y-5">
                  <LimeVisualization limeData={prediction.lime_data} imageUrl={prediction.imageUrl} />
                </div>
              )}
            </div>

            {/* Download */}
            <button
              onClick={handleDownload}
              className="w-full py-3.5 bg-[#1a1d24] hover:bg-[#20242c] text-slate-300 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 border border-white/5 shadow-sm hover:shadow-md hover:text-white"
            >
              <Download className="w-5 h-5" />
              Download Explainability Report
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
