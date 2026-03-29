import { Layers, Box, GitBranch, Zap, BarChart3, Info } from 'lucide-react';

export const ModelConfig = () => {
  const layers = [
    { name: 'Conv2D Block 1', type: 'CNN', params: '9,472', shape: '(224, 224, 3) → (112, 112, 32)', activation: 'ReLU' },
    { name: 'Conv2D Block 2', type: 'CNN', params: '18,496', shape: '(112, 112, 32) → (56, 56, 64)', activation: 'ReLU' },
    { name: 'Conv2D Block 3', type: 'CNN', params: '73,856', shape: '(56, 56, 64) → (28, 28, 128)', activation: 'ReLU' },
    { name: 'GlobalAvgPool', type: 'CNN', params: '0', shape: '(28, 28, 128) → (128)', activation: '—' },
    { name: 'LSTM Layer', type: 'LSTM', params: '33,792', shape: '(24, 5) → (24, 64)', activation: 'tanh' },
    { name: 'Attention Layer', type: 'Attention', params: '4,225', shape: '(24, 64) → (64)', activation: 'softmax' },
    { name: 'Fusion Dense', type: 'Fusion', params: '24,640', shape: '(192) → (128)', activation: 'ReLU' },
    { name: 'Output Layer', type: 'Output', params: '774', shape: '(128) → (6)', activation: 'softmax' },
  ];

  const hyperparams = [
    { label: 'Optimizer', value: 'Adam' },
    { label: 'Learning Rate', value: '0.001' },
    { label: 'Batch Size', value: '32' },
    { label: 'Epochs Trained', value: '50' },
    { label: 'Early Stopping', value: 'patience=10' },
    { label: 'Loss Function', value: 'Categorical Crossentropy' },
    { label: 'LR Scheduler', value: 'ReduceOnPlateau (0.5×)' },
    { label: 'Dropout Rate', value: '0.3' },
  ];

  const totalParams = 165255;
  const trainableParams = 164871;

  const typeColor = (type: string) => {
    switch (type) {
      case 'CNN': return 'bg-purple-500/15 text-purple-400 border-purple-500/20';
      case 'LSTM': return 'bg-indigo-500/15 text-indigo-400 border-indigo-500/20';
      case 'Attention': return 'bg-amber-500/15 text-amber-400 border-amber-500/20';
      case 'Fusion': return 'bg-teal-500/15 text-teal-400 border-teal-500/20';
      case 'Output': return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20';
      default: return 'bg-slate-500/15 text-slate-400 border-slate-500/20';
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-white tracking-tight">Model Configuration</h2>
        <p className="text-slate-400">Multi-Modal Fusion CNN+LSTM architecture with Attention mechanism</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Parameters', value: totalParams.toLocaleString(), icon: Box, color: 'indigo' },
          { label: 'Trainable', value: trainableParams.toLocaleString(), icon: Zap, color: 'emerald' },
          { label: 'Architecture', value: 'CNN+LSTM+Attn', icon: GitBranch, color: 'purple' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className={`p-5 bg-[#0f111a]/80 rounded-2xl border border-${card.color}-500/20 backdrop-blur-sm relative overflow-hidden group hover:border-${card.color}-500/40 transition-all duration-300`}>
              <div className={`absolute top-0 right-0 w-20 h-20 bg-${card.color}-500/5 rounded-full blur-[40px] -mr-5 -mt-5 pointer-events-none`} />
              <div className="flex items-center gap-3 mb-2">
                <Icon className={`w-4 h-4 text-${card.color}-400`} />
                <span className="text-xs text-slate-400 uppercase font-bold tracking-wider">{card.label}</span>
              </div>
              <p className="text-2xl font-black text-white">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Architecture Visual */}
      <div className="p-6 bg-[#0f111a]/80 rounded-2xl border border-white/5 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 bg-purple-500/20 rounded-xl border border-purple-500/30">
            <Layers className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h3 className="font-bold text-white">Layer Architecture</h3>
            <p className="text-xs text-slate-400">Sequential model topology with branch fusion</p>
          </div>
        </div>

        <div className="space-y-2">
          {layers.map((layer, idx) => (
            <div key={idx} className="flex items-center gap-3 p-3 bg-[#0a0c10]/60 rounded-xl border border-white/5 hover:border-white/10 transition-all group/row cursor-default">
              <div className="w-8 h-8 flex items-center justify-center bg-slate-800 rounded-lg text-xs font-bold text-slate-400">{idx + 1}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-200">{layer.name}</p>
                <p className="text-xs text-slate-500 font-mono">{layer.shape}</p>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${typeColor(layer.type)}`}>{layer.type}</span>
              <span className="text-xs text-slate-500 w-16 text-right font-mono">{layer.params}</span>
              <span className="text-xs text-slate-600 w-14 text-right">{layer.activation}</span>
            </div>
          ))}
        </div>

        {/* Connection lines */}
        <div className="flex items-center justify-center gap-2 mt-5 text-xs text-slate-500">
          <span className="px-2 py-1 bg-purple-500/10 text-purple-400 rounded font-bold border border-purple-500/20">CNN Branch</span>
          <span className="text-slate-600">+</span>
          <span className="px-2 py-1 bg-indigo-500/10 text-indigo-400 rounded font-bold border border-indigo-500/20">LSTM Branch</span>
          <span className="text-slate-600">→</span>
          <span className="px-2 py-1 bg-amber-500/10 text-amber-400 rounded font-bold border border-amber-500/20">Attention</span>
          <span className="text-slate-600">→</span>
          <span className="px-2 py-1 bg-teal-500/10 text-teal-400 rounded font-bold border border-teal-500/20">Fusion</span>
          <span className="text-slate-600">→</span>
          <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded font-bold border border-emerald-500/20">AQI Class</span>
        </div>
      </div>

      {/* Hyperparameters */}
      <div className="p-6 bg-[#0f111a]/80 rounded-2xl border border-white/5 backdrop-blur-sm">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 bg-amber-500/20 rounded-xl border border-amber-500/30">
            <BarChart3 className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h3 className="font-bold text-white">Training Hyperparameters</h3>
            <p className="text-xs text-slate-400">Configuration used for the current deployed model</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {hyperparams.map((hp) => (
            <div key={hp.label} className="p-3 bg-[#0a0c10]/60 rounded-xl border border-white/5">
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">{hp.label}</p>
              <p className="text-sm font-bold text-slate-200">{hp.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 p-4 bg-indigo-500/5 rounded-xl border border-indigo-500/15">
        <Info className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-slate-400 leading-relaxed">
          This model was trained on <span className="text-slate-200 font-semibold">multi-modal data</span> combining satellite/street-level imagery (CNN branch) with 24-hour pollutant time-series (LSTM branch). 
          The attention mechanism dynamically weights temporal features for improved classification accuracy.
        </p>
      </div>
    </div>
  );
};
