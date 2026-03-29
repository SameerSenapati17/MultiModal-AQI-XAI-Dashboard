import { useState } from 'react';
import { Sparkles, Download, BarChart3, Activity, Heart, Sliders } from 'lucide-react';
import { ImageUpload } from './ImageUpload';
import { CircularProgress } from './CircularProgress';
import { ScenarioSimulator } from './ScenarioSimulator';
import { CounterfactualPanel } from './CounterfactualPanel';
import { AQIBreakdown } from './AQIBreakdown';
import { AnomalyAlert } from './AnomalyAlert';
import { TemporalInsights } from './TemporalInsights';
import { FeatureInteractions } from './FeatureInteractions';
import { PersonalizedRisk } from './PersonalizedRisk';
import { ModelConfidence } from './ModelConfidence';
import { generateMockSensorData, flattenSensorData } from '../utils/sensorDataGenerator';
import { fetchRealSensorData } from '../utils/openWeatherAPI';
import { getAQIClassInfo } from '../utils/aqiConfig';
import { PredictionResult } from '../types';
import { FutureForecastChart } from './FutureForecastChart';

interface AQIPredictionProps {
  onPredictionComplete: (result: PredictionResult) => void;
  onError: (message: string, details?: string) => void;
}

type ResultTab = 'overview' | 'analysis' | 'health' | 'simulator';

const RESULT_TABS: { key: ResultTab; label: string; icon: typeof BarChart3; description: string }[] = [
  { key: 'overview', label: 'Overview', icon: BarChart3, description: 'Core prediction & breakdown' },
  { key: 'analysis', label: 'Deep Analysis', icon: Activity, description: 'Counterfactuals & interactions' },
  { key: 'health', label: 'Health & Risk', icon: Heart, description: 'Personalized risk profile' },
  { key: 'simulator', label: 'Simulator', icon: Sliders, description: 'What-if scenarios & forecast' },
];

export const AQIPrediction = ({ onPredictionComplete, onError }: AQIPredictionProps) => {
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [sensorData, setSensorData] = useState<number[][] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [activeTab, setActiveTab] = useState<ResultTab>('overview');
  const [tabDirection, setTabDirection] = useState<'left' | 'right'>('right');

  const handleImageSelect = (file: File) => {
    setImage(file);
    const url = URL.createObjectURL(file);
    setImagePreview(url);
    setResult(null);
  };

  const handleRemoveImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImage(null);
    setImagePreview('');
    setResult(null);
  };

  const handleTabChange = (tab: ResultTab) => {
    const currentIdx = RESULT_TABS.findIndex(t => t.key === activeTab);
    const newIdx = RESULT_TABS.findIndex(t => t.key === tab);
    setTabDirection(newIdx > currentIdx ? 'right' : 'left');
    setActiveTab(tab);
  };

  const handlePredict = async (
    simulatePm25Mod: number = 0,
    simulatePm10Mod: number = 0,
    simulateNo2Mod: number = 0,
    simulateCoMod: number = 0,
    simulateSo2Mod: number = 0
  ) => {
    if (!image) {
      onError('Missing Input', 'Please upload an image');
      return;
    }

    setIsLoading(true);
    setResult(null);

    let currentSensorData = sensorData;
    if (!currentSensorData) {
      if (location.trim()) {
        try {
          currentSensorData = await fetchRealSensorData(location);
        } catch (e) {
          console.warn('Fallback to mock', e);
          currentSensorData = generateMockSensorData();
        }
      } else {
        currentSensorData = generateMockSensorData();
      }
      setSensorData(currentSensorData);
    }

    let modifiedData = currentSensorData;
    const hasMods = simulatePm25Mod !== 0 || simulatePm10Mod !== 0 || simulateNo2Mod !== 0 || simulateCoMod !== 0 || simulateSo2Mod !== 0;
    if (hasMods) {
      modifiedData = currentSensorData.map(row => {
        let [pm25, pm10, no2, co, so2] = row;
        pm25 = Math.max(0, pm25 * (1 + simulatePm25Mod / 100));
        pm10 = Math.max(0, pm10 * (1 + simulatePm10Mod / 100));
        no2 = Math.max(0, no2 * (1 + simulateNo2Mod / 100));
        co = Math.max(0, co * (1 + simulateCoMod / 100));
        so2 = Math.max(0, so2 * (1 + simulateSo2Mod / 100));
        return [pm25, pm10, no2, co, so2];
      });
    }

    try {
      const formData = new FormData();
      formData.append('image', image);

      const flattenedData = flattenSensorData(modifiedData);
      flattenedData.forEach((value) => {
        formData.append('timeseries', value.toString());
      });

      const response = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();
      const predictionResult: PredictionResult = {
        id: Date.now().toString(),
        timestamp: new Date(),
        aqi_class: data.aqi_class || data.class || 'Unknown',
        confidence: data.confidence * 100,
        feature_importance: data.feature_importance,
        forecast: data.forecast,
        imageUrl: imagePreview,
        imageFile: image,
        counterfactual_text: data.counterfactual_text,
        aqi_breakdown: data.aqi_breakdown,
        anomalies: data.anomalies,
        temporal_insights: data.temporal_insights,
        feature_interactions: data.feature_interactions,
        branch_confidence: data.branch_confidence,
      };

      setResult(predictionResult);
      setActiveTab('overview');
      onPredictionComplete(predictionResult);
    } catch (error) {
      onError(
        'Prediction Failed',
        error instanceof Error ? error.message : 'Unable to connect to backend'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!result) return;

    const resultText = `AQI Prediction Result
Class: ${result.aqi_class}
Confidence: ${result.confidence.toFixed(2)}%
Timestamp: ${result.timestamp.toLocaleString()}

--- Counterfactual Analysis ---
${result.counterfactual_text?.map(c => c.text).join('\n') || 'N/A'}

--- AQI Breakdown ---
${result.aqi_breakdown?.map(b => `${b.pollutant}: ${b.percentage.toFixed(1)}%`).join('\n') || 'N/A'}

--- Anomalies ---
${result.anomalies?.map(a => a.text).join('\n') || 'None detected'}

--- Branch Confidence ---
CNN: ${result.branch_confidence?.cnn_contribution_pct.toFixed(0)}%
LSTM: ${result.branch_confidence?.lstm_contribution_pct.toFixed(0)}%
Agreement: ${result.branch_confidence?.model_agreement.toFixed(0)}%`;

    const blob = new Blob([resultText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aqi-prediction-${result.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const aqiInfo = result ? getAQIClassInfo(result.aqi_class) : null;

  return (
    <div className="relative group backdrop-blur-xl bg-[#0f111a]/80 rounded-[2rem] border border-white/5 p-8 shadow-2xl overflow-hidden transition-all duration-500 hover:border-indigo-500/30 hover:shadow-[0_0_40px_-10px_rgba(99,102,241,0.2)]">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/0 via-purple-500/0 to-indigo-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

      <div className="relative flex items-center gap-4 mb-8">
        <div className="p-3.5 bg-gradient-to-br from-indigo-500/20 to-purple-600/10 rounded-2xl border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
          <Sparkles className="w-6 h-6 text-indigo-400" />
        </div>
        <h2 className="text-2xl font-bold bg-gradient-to-r from-white to-gray-200 bg-clip-text text-transparent">AQI Prediction Analysis</h2>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-slate-300 mb-3">Upload Environment Image</label>
          <ImageUpload onImageSelect={handleImageSelect} previewUrl={imagePreview} onRemove={handleRemoveImage} />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-300 mb-3">Location (Optional, enables Real-World Sensor Data)</label>
          <input
            type="text"
            placeholder="e.g. New Delhi, London..."
            value={location}
            onChange={(e) => { setLocation(e.target.value); setSensorData(null); }}
            className="w-full px-4 py-3 bg-[#0f111a]/50 text-slate-100 rounded-xl border border-indigo-500/20 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none placeholder-slate-500 transition-all font-medium"
          />
        </div>

        <button
          onClick={() => handlePredict()}
          disabled={!image || isLoading}
          className="relative w-full px-6 py-4 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] disabled:scale-100 shadow-[0_0_20px_rgba(99,102,241,0.2)] hover:shadow-[0_0_30px_rgba(99,102,241,0.4)] disabled:shadow-none overflow-hidden group/btn border border-indigo-400/20 disabled:border-white/5"
        >
          {isLoading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Analyzing Environment...
            </div>
          ) : (
            'Analyze & Predict AQI'
          )}
        </button>

        {/* ━━━━━━━━━━━━━━━━━━━━━━━━━ RESULTS AREA ━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        {result && aqiInfo && (
          <div className="mt-6 space-y-0 animate-fade-in">

            {/* 🚨 Anomaly Alert — Always visible if anomalies exist */}
            <AnomalyAlert anomalies={result.anomalies} />

            {/* ─── Compact Core Metric Strip ─── */}
            <div className="p-5 bg-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 shadow-inner mt-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 flex-1">
                  <div className={`px-4 py-2 ${aqiInfo.bgColor} ${aqiInfo.textColor} rounded-xl font-bold text-2xl shadow-lg`}>
                    {result.aqi_class}
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Predicted AQI</p>
                    <p className="text-sm text-slate-200 font-semibold">Confidence: {result.confidence.toFixed(1)}%</p>
                  </div>
                </div>
                <CircularProgress percentage={result.confidence} color={aqiInfo.color} size={70} strokeWidth={6} />
              </div>
            </div>

            {/* ─── Tab Navigation ─── */}
            <div className="flex gap-1 p-1.5 bg-[#0a0c10]/80 rounded-2xl border border-white/5 mt-5 overflow-x-auto scrollbar-none">
              {RESULT_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.key;
                const hasAlert = tab.key === 'overview' && result.anomalies && result.anomalies.length > 0;
                return (
                  <button
                    key={tab.key}
                    onClick={() => handleTabChange(tab.key)}
                    className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-bold transition-all duration-300 flex-1 justify-center whitespace-nowrap relative ${
                      isActive
                        ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.1)]'
                        : 'text-slate-500 hover:text-slate-300 hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                    {hasAlert && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-[#0a0c10] animate-pulse" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* ─── Tab Content with Slide Animation ─── */}
            <div className="relative overflow-hidden rounded-2xl mt-3">
              <div
                key={activeTab}
                className={`transition-all duration-500 ease-out ${
                  tabDirection === 'right' 
                    ? 'animate-slide-in-right' 
                    : 'animate-slide-in-left'
                }`}
              >
                {/* ═══ TAB 1: OVERVIEW ═══ */}
                {activeTab === 'overview' && (
                  <div className="space-y-5">
                    <AQIBreakdown breakdown={result.aqi_breakdown} />
                    <CounterfactualPanel counterfactuals={result.counterfactual_text} />
                  </div>
                )}

                {/* ═══ TAB 2: DEEP ANALYSIS ═══ */}
                {activeTab === 'analysis' && (
                  <div className="space-y-5">
                    <TemporalInsights insights={result.temporal_insights} />
                    <FeatureInteractions interactions={result.feature_interactions} />
                  </div>
                )}

                {/* ═══ TAB 3: HEALTH & RISK ═══ */}
                {activeTab === 'health' && (
                  <div className="space-y-5">
                    <PersonalizedRisk aqiClass={result.aqi_class} />
                    <ModelConfidence branchConfidence={result.branch_confidence} />
                  </div>
                )}

                {/* ═══ TAB 4: SIMULATOR ═══ */}
                {activeTab === 'simulator' && (
                  <div className="space-y-5">
                    {result.forecast && (
                      <FutureForecastChart forecast={result.forecast} />
                    )}
                    <ScenarioSimulator onSimulate={handlePredict} isLoading={isLoading} disabled={!image} />
                  </div>
                )}
              </div>
            </div>

            {/* Download — always visible */}
            <button
              onClick={handleDownload}
              className="w-full px-4 py-3 bg-slate-800/50 hover:bg-slate-700/50 text-slate-300 rounded-xl transition-colors flex items-center justify-center gap-2 font-medium mt-4 border border-white/5"
            >
              <Download className="w-4 h-4" />
              Download Full Report
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
