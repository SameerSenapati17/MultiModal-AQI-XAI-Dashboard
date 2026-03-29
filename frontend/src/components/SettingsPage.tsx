import { useState } from 'react';
import { Palette, Bell, Server, Shield, Save, Check, Monitor, Moon } from 'lucide-react';

interface SettingSection {
  id: string;
  label: string;
  icon: typeof Server;
}

const SECTIONS: SettingSection[] = [
  { id: 'api', label: 'API Configuration', icon: Server },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'privacy', label: 'Privacy & Data', icon: Shield },
];

export const SettingsPage = () => {
  const [activeSection, setActiveSection] = useState('api');
  const [saved, setSaved] = useState(false);

  // API Settings
  const [apiUrl, setApiUrl] = useState('http://localhost:8000');
  const [apiTimeout, setApiTimeout] = useState('30');
  const [apiRetries, setApiRetries] = useState('3');

  // Appearance
  const [theme, setTheme] = useState<'dark' | 'system'>('dark');
  const [animationsEnabled, setAnimationsEnabled] = useState(true);
  const [compactMode, setCompactMode] = useState(false);

  // Notifications
  const [predictionAlerts, setPredictionAlerts] = useState(true);
  const [anomalyAlerts, setAnomalyAlerts] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Privacy
  const [saveHistory, setSaveHistory] = useState(true);
  const [analytics, setAnalytics] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const Toggle = ({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) => (
    <div className="flex items-center justify-between p-3 bg-[#0a0c10]/60 rounded-xl border border-white/5 hover:border-white/10 transition-all">
      <span className="text-sm text-slate-300 font-medium">{label}</span>
      <label className="relative inline-flex items-center cursor-pointer">
        <input type="checkbox" className="sr-only peer" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-500 shadow-inner border border-white/5"></div>
      </label>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-white tracking-tight">Settings</h2>
        <p className="text-slate-400">Configure your AQI Prediction Studio preferences</p>
      </div>

      <div className="flex gap-6">
        {/* Section Nav */}
        <div className="w-56 flex-shrink-0 hidden md:block">
          <nav className="space-y-1 sticky top-0">
            {SECTIONS.map((section) => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex items-center gap-3 w-full px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    activeSection === section.id
                      ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {section.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-6">
          {activeSection === 'api' && (
            <div className="p-6 bg-[#0f111a]/80 rounded-2xl border border-white/5 backdrop-blur-sm space-y-5 animate-fade-in">
              <div className="flex items-center gap-3 mb-2">
                <Server className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-white">API Configuration</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-slate-400 font-bold uppercase tracking-wider mb-2">Backend API URL</label>
                  <input
                    type="text" value={apiUrl} onChange={(e) => setApiUrl(e.target.value)}
                    className="w-full px-4 py-3 bg-[#0a0c10]/60 text-slate-100 rounded-xl border border-white/10 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none font-mono text-sm transition-all"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 font-bold uppercase tracking-wider mb-2">Timeout (seconds)</label>
                    <input
                      type="number" value={apiTimeout} onChange={(e) => setApiTimeout(e.target.value)}
                      className="w-full px-4 py-3 bg-[#0a0c10]/60 text-slate-100 rounded-xl border border-white/10 focus:border-indigo-500 outline-none font-mono text-sm transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 font-bold uppercase tracking-wider mb-2">Max Retries</label>
                    <input
                      type="number" value={apiRetries} onChange={(e) => setApiRetries(e.target.value)}
                      className="w-full px-4 py-3 bg-[#0a0c10]/60 text-slate-100 rounded-xl border border-white/10 focus:border-indigo-500 outline-none font-mono text-sm transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'appearance' && (
            <div className="p-6 bg-[#0f111a]/80 rounded-2xl border border-white/5 backdrop-blur-sm space-y-5 animate-fade-in">
              <div className="flex items-center gap-3 mb-2">
                <Palette className="w-5 h-5 text-purple-400" />
                <h3 className="font-bold text-white">Appearance</h3>
              </div>

              <div>
                <label className="block text-xs text-slate-400 font-bold uppercase tracking-wider mb-3">Theme</label>
                <div className="flex gap-3">
                  {[
                    { key: 'dark' as const, label: 'Dark', icon: Moon },
                    { key: 'system' as const, label: 'System', icon: Monitor },
                  ].map((t) => {
                    const Icon = t.icon;
                    return (
                      <button
                        key={t.key}
                        onClick={() => setTheme(t.key)}
                        className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-bold transition-all border ${
                          theme === t.key
                            ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
                            : 'bg-[#0a0c10]/60 text-slate-400 border-white/5 hover:border-white/15'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {t.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Toggle checked={animationsEnabled} onChange={setAnimationsEnabled} label="Enable Animations" />
              <Toggle checked={compactMode} onChange={setCompactMode} label="Compact Mode" />
            </div>
          )}

          {activeSection === 'notifications' && (
            <div className="p-6 bg-[#0f111a]/80 rounded-2xl border border-white/5 backdrop-blur-sm space-y-4 animate-fade-in">
              <div className="flex items-center gap-3 mb-2">
                <Bell className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-white">Notifications</h3>
              </div>

              <Toggle checked={predictionAlerts} onChange={setPredictionAlerts} label="Prediction Completion Alerts" />
              <Toggle checked={anomalyAlerts} onChange={setAnomalyAlerts} label="Anomaly Detection Alerts" />
              <Toggle checked={soundEnabled} onChange={setSoundEnabled} label="Sound Effects" />
            </div>
          )}

          {activeSection === 'privacy' && (
            <div className="p-6 bg-[#0f111a]/80 rounded-2xl border border-white/5 backdrop-blur-sm space-y-4 animate-fade-in">
              <div className="flex items-center gap-3 mb-2">
                <Shield className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-white">Privacy & Data</h3>
              </div>

              <Toggle checked={saveHistory} onChange={setSaveHistory} label="Save Prediction History" />
              <Toggle checked={analytics} onChange={setAnalytics} label="Usage Analytics" />

              <div className="pt-3 border-t border-white/5">
                <button className="px-4 py-2.5 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 rounded-xl text-sm font-bold transition-all border border-rose-500/20">
                  Clear All Local Data
                </button>
              </div>
            </div>
          )}

          {/* Save */}
          <button
            onClick={handleSave}
            className={`w-full py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 border ${
              saved
                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                : 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30 hover:bg-indigo-500/25'
            }`}
          >
            {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saved ? 'Settings Saved' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
};
