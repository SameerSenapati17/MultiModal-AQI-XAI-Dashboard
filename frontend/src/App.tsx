import { useState, useCallback } from 'react';
import { LayoutDashboard, Database, Settings, Bell, Search, ShieldAlert, Cpu, Menu, History, User } from 'lucide-react';
import { AQIPrediction } from './components/AQIPrediction';
import { GradCAM } from './components/GradCAM';
import { PredictionHistory } from './components/PredictionHistory';
import { StatusIndicator } from './components/StatusIndicator';
import { ToastContainer } from './components/Toast';
import { DashboardStats } from './components/DashboardStats';
import { ModelConfig } from './components/ModelConfig';
import { TrainingData } from './components/TrainingData';
import { SettingsPage } from './components/SettingsPage';
import { PredictionResult, ToastMessage } from './types';

type ViewType = 'overview' | 'model' | 'data' | 'settings' | 'profile';

function App() {
  const [predictions, setPredictions] = useState<PredictionResult[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [showExplainability, setShowExplainability] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [isHistoryCollapsed, setIsHistoryCollapsed] = useState(false);
  const [currentView, setCurrentView] = useState<ViewType>('overview');

  const addToast = useCallback((type: 'error' | 'success' | 'info', message: string, details?: string) => {
    const toast: ToastMessage = {
      id: Date.now().toString(),
      type,
      message,
      details,
    };
    setToasts((prev) => [...prev, toast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== toast.id));
    }, 5000);
  }, []);

  const handlePredictionComplete = useCallback((result: PredictionResult) => {
    setPredictions((prev) => [result, ...prev]);
    addToast('success', 'Prediction Complete', `AQI class: ${result.aqi_class}`);
  }, [addToast]);

  const handleError = useCallback((message: string, details?: string) => {
    addToast('error', message, details);
  }, [addToast]);

  const handleClearHistory = useCallback(() => {
    setPredictions([]);
    addToast('info', 'History Cleared');
  }, [addToast]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navItems: { key: ViewType; label: string; icon: typeof LayoutDashboard; badge?: string; section: string }[] = [
    { key: 'overview', label: 'Explainability Engine', icon: LayoutDashboard, section: 'Workspace' },
    { key: 'model', label: 'Model Config', icon: Cpu, badge: 'V2.1', section: 'Machine Learning' },
    { key: 'data', label: 'Training Data', icon: Database, section: 'Machine Learning' },
    { key: 'settings', label: 'Settings', icon: Settings, section: 'System' },
    { key: 'profile', label: 'Profile', icon: User, section: 'System' },
  ];

  // Group nav items by section
  const sections = navItems.reduce<Record<string, typeof navItems>>((acc, item) => {
    if (!acc[item.section]) acc[item.section] = [];
    acc[item.section].push(item);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-slate-950 font-sans relative overflow-hidden selection:bg-indigo-500/30 selection:text-indigo-200 flex">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 blur-[120px] rounded-full animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 blur-[120px] rounded-full animate-pulse" style={{ animationDuration: '12s' }} />
      </div>

      <ToastContainer toasts={toasts} onClose={removeToast} />

      {/* --- LEFT SIDEBAR (Navigation) --- */}
      <aside className={`relative z-20 hidden lg:flex flex-col border-r border-white/5 bg-[#0a0c10]/80 backdrop-blur-3xl h-screen flex-shrink-0 transition-all duration-300 ease-in-out ${isSidebarCollapsed ? 'w-[80px] items-center' : 'w-64'}`}>
        <div className={`p-6 flex items-center border-b border-white/5 w-full ${isSidebarCollapsed ? 'justify-center px-0' : 'px-6'}`}>
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="p-2 text-slate-400 hover:text-white transition-colors rounded-xl hover:bg-white/5 flex-shrink-0"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>

        <div className={`flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 py-6 space-y-6 w-full ${isSidebarCollapsed ? 'px-2' : 'px-4'}`}>
          {Object.entries(sections).filter(([sec]) => sec !== 'System').map(([section, items]) => (
            <div key={section}>
              {!isSidebarCollapsed && <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">{section}</p>}
              <nav className="space-y-1.5 flex flex-col">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentView === item.key;
                  return (
                    <button
                      key={item.key}
                      onClick={() => setCurrentView(item.key)}
                      className={`flex items-center py-2.5 rounded-lg group transition-all border w-full text-left ${
                        isActive 
                          ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20' 
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border-transparent'
                      } ${isSidebarCollapsed ? 'justify-center' : 'px-3 gap-3'}`}
                    >
                      <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-400'}`} />
                      {!isSidebarCollapsed && (
                        <>
                          <span className="font-medium text-sm flex-1">{item.label}</span>
                          {item.badge && (
                            <span className="bg-indigo-500/20 text-indigo-400 py-0.5 px-2 rounded-full text-[10px] font-bold">{item.badge}</span>
                          )}
                        </>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* Bottom nav items (Settings) */}
        <div className={`p-4 border-t border-white/5 w-full space-y-1.5 ${isSidebarCollapsed ? 'flex flex-col items-center' : ''}`}>
          {sections['System']?.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setCurrentView(item.key)}
                className={`flex items-center py-2.5 rounded-lg group transition-all w-full ${
                  isActive 
                    ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
                } ${isSidebarCollapsed ? 'justify-center' : 'px-3 gap-3'}`}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-400'}`} />
                {!isSidebarCollapsed && <span className="font-medium text-sm">{item.label}</span>}
              </button>
            );
          })}
        </div>
      </aside>

      {/* --- CENTER MAIN CONTENT --- */}
      <div className="relative z-10 flex flex-col flex-1 min-w-0 h-screen overflow-hidden">
        {/* Top Header */}
        <header className="border-b border-white/5 backdrop-blur-xl bg-[#0f111a]/80 sticky top-0 z-50 h-[89px] flex items-center justify-between px-6 lg:px-10">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative w-full max-w-md hidden md:block">
              <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 transform -translate-y-1/2" />
              <input 
                type="text" 
                placeholder="Search locations, reports..." 
                className="w-full pl-11 pr-4 py-2.5 bg-[#1a1d24]/50 border border-white/5 rounded-full text-sm text-slate-200 focus:outline-none focus:border-indigo-500/50 focus:bg-[#1a1d24] transition-all"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <StatusIndicator apiUrl="http://localhost:8000" />
            <div className="w-px h-6 bg-white/10 hidden md:block"></div>
            <button className="relative p-2 text-slate-400 hover:text-slate-200 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full border border-slate-900"></span>
            </button>
            <button 
              onClick={() => setIsHistoryCollapsed(!isHistoryCollapsed)}
              className="relative p-2 text-slate-400 hover:text-slate-200 hover:bg-white/5 rounded-xl transition-colors xl:block hidden"
              title="Toggle History Timeline"
            >
              <History className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setCurrentView('profile')}
              className="w-9 h-9 ml-2 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-sm font-bold text-white shadow-lg border-2 border-slate-900 cursor-pointer hover:scale-105 transition-transform"
            >
              SS
            </button>
          </div>
        </header>

        {/* Scrollable Center (Dynamically Rendered View) */}
        <main className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-800 p-6 lg:p-10">
          <div className="max-w-4xl mx-auto space-y-8">
            
            {/* ═══ OVERVIEW (PREDICTION STUDIO) ═══ */}
            {currentView === 'overview' && (
              <>
                <div className="space-y-2">
                  <h2 className="text-3xl font-bold text-white tracking-tight">AQI Prediction Studio</h2>
                  <p className="text-slate-400">Upload environmental imagery to generate multi-modal particulate forecasts.</p>
                </div>

                {/* SaaS Dashboard Stats */}
                <DashboardStats predictions={predictions} />

                <AQIPrediction
                  onPredictionComplete={handlePredictionComplete}
                  onError={handleError}
                />

                {predictions.length > 0 && (
                  <div className="flex items-center justify-between p-5 backdrop-blur-xl bg-[#0f111a]/80 rounded-[1.5rem] border border-white/5 shadow-lg relative group transition-all duration-300 hover:border-purple-500/30">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-purple-500/20 rounded-xl border border-purple-500/20">
                        <ShieldAlert className="w-5 h-5 text-purple-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-slate-200">AI Explainability Suite</h3>
                        <p className="text-sm text-slate-400">Grad-CAM heatmaps, SHAP importance, LIME occlusion analysis</p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={showExplainability}
                        onChange={(e) => setShowExplainability(e.target.checked)}
                      />
                      <div className="w-14 h-7 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-purple-500 shadow-inner border border-white/5 disabled:opacity-50"></div>
                    </label>
                  </div>
                )}

                {showExplainability && predictions.length > 0 && (
                  <div className="animate-fade-in pb-10">
                    <GradCAM prediction={predictions[0]} onError={handleError} />
                  </div>
                )}
              </>
            )}

            {/* ═══ MODEL CONFIG ═══ */}
            {currentView === 'model' && (
              <div className="animate-fade-in">
                <ModelConfig />
              </div>
            )}

            {/* ═══ TRAINING DATA ═══ */}
            {currentView === 'data' && (
              <div className="animate-fade-in">
                <TrainingData />
              </div>
            )}

            {/* ═══ SETTINGS ═══ */}
            {currentView === 'settings' && (
              <div className="animate-fade-in">
                <SettingsPage />
              </div>
            )}

            {/* ═══ PROFILE ═══ */}
            {currentView === 'profile' && (
              <div className="animate-fade-in space-y-6">
                <div className="space-y-2">
                  <h2 className="text-3xl font-bold text-white tracking-tight">Profile</h2>
                  <p className="text-slate-400">Your researcher account and session activity</p>
                </div>

                <div className="p-8 bg-[#0f111a]/80 rounded-2xl border border-white/5 backdrop-blur-sm">
                  <div className="flex items-center gap-6 mb-8">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-2xl font-black text-white shadow-xl">
                      SS
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">Sameer Senapati</h3>
                      <p className="text-slate-400 font-medium">AI Research Engineer</p>
                      <p className="text-xs text-slate-500 mt-1">sameer@multimodal-aqi.research</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { label: 'Predictions Made', value: predictions.length.toString() },
                      { label: 'Favorite Model', value: 'CNN+LSTM' },
                      { label: 'Research Focus', value: 'XAI' },
                      { label: 'Member Since', value: 'Mar 2026' },
                    ].map((stat) => (
                      <div key={stat.label} className="p-4 bg-[#0a0c10]/60 rounded-xl border border-white/5 text-center">
                        <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{stat.label}</p>
                        <p className="text-lg font-black text-white mt-1">{stat.value}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="p-6 bg-[#0f111a]/80 rounded-2xl border border-white/5 backdrop-blur-sm">
                  <h3 className="font-bold text-white mb-4">Recent Activity</h3>
                  <div className="space-y-3">
                    {predictions.length > 0 ? predictions.slice(0, 5).map((p, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-3 bg-[#0a0c10]/60 rounded-xl border border-white/5">
                        <div className="w-2 h-2 bg-indigo-500 rounded-full flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-slate-300 font-medium">
                            Predicted <span className="text-indigo-400 font-bold">{p.aqi_class}</span> with {p.confidence.toFixed(1)}% confidence
                          </p>
                          <p className="text-xs text-slate-500">{p.timestamp.toLocaleString()}</p>
                        </div>
                      </div>
                    )) : (
                      <p className="text-sm text-slate-500 text-center py-4">No activity yet. Run your first prediction!</p>
                    )}
                  </div>
                </div>
              </div>
            )}

          </div>
        </main>
      </div>

      {/* --- RIGHT SIDEBAR (History) --- */}
      <aside className={`relative z-20 hidden xl:flex flex-col border-white/5 bg-[#0a0c10]/60 backdrop-blur-3xl h-screen flex-shrink-0 transition-all duration-300 ease-in-out overflow-hidden ${isHistoryCollapsed ? 'w-0 border-l-0 opacity-0' : 'w-[24rem] border-l opacity-100'}`}>
        <PredictionHistory
          predictions={predictions}
          onClear={handleClearHistory}
        />
      </aside>
    </div>
  );
}

export default App;
