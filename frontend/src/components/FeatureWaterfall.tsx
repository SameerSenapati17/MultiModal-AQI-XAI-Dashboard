import { TrendingUp, TrendingDown, RefreshCw } from 'lucide-react';

interface FeatureWaterfallProps {
  importance?: number[];
}

const POLLUTANTS = ['PM2.5', 'PM10', 'NO2', 'CO', 'SO2'];

export const FeatureWaterfall = ({ importance }: FeatureWaterfallProps) => {
    if (!importance || importance.length === 0) return null;

    // Find max absolute value to scale bars relative to 100%
    const maxVal = Math.max(...importance.map(Math.abs));
    
    return (
        <div className="w-full bg-[#1a1d24]/50 border border-white/5 rounded-2xl p-6 shadow-inner relative group h-full">
            <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4">
                <div>
                    <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.8)] animate-pulse hidden sm:block"></span>
                        Feature Impact Analytics
                    </h3>
                    <p className="text-sm text-slate-400 mt-1">SHAP-proxy differential impact (+/-) on final prediction.</p>
                </div>
                <div className="text-[10px] font-bold px-2 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded uppercase tracking-wider hidden sm:flex items-center gap-1">
                    <RefreshCw className="w-3 h-3" /> Base: 24h
                </div>
            </div>

            <div className="space-y-5">
                {/* Header Labels */}
                <div className="flex text-[10px] font-bold text-slate-500 uppercase tracking-wider px-2">
                    <div className="w-16">Feature</div>
                    <div className="flex-1 flex justify-between px-2">
                        <span>Improving (-AQI)</span>
                        <span>Worsening (+AQI)</span>
                    </div>
                    <div className="w-16 text-right">Impact</div>
                </div>

                {/* Bars */}
                {importance.map((val, idx) => {
                    const isPositive = val > 0;
                    // Scale width strictly up to 50% max (since 50% is the center point for either side)
                    const normalizedWidth = maxVal === 0 ? 0 : (Math.abs(val) / maxVal) * 50;
                    
                    // Render safe widths
                    const finalWidth = Math.max(2, normalizedWidth); // 2% minimum width for visibility
                    
                    return (
                        <div key={POLLUTANTS[idx]} className="flex items-center gap-3 text-sm px-2 hover:bg-white/5 p-1 rounded-lg transition-colors cursor-default">
                            {/* Pollutant Name */}
                            <div className="w-16 font-bold text-slate-300">
                                {POLLUTANTS[idx]}
                            </div>
                            
                            {/* Visual Bar Area */}
                            <div className="flex-1 relative h-6 bg-[#0f111a]/80 shadow-inner rounded-md flex overflow-hidden border border-white/5">
                                {/* Absolute Center Line */}
                                <div className="absolute left-1/2 top-0 bottom-0 w-[2px] bg-slate-700/80 z-10 
                                            shadow-[0_0_10px_rgba(255,255,255,0.1)] -translate-x-1/2" />
                                
                                {/* Negative Growth (Left side of center - green) */}
                                <div className="w-1/2 relative h-full">
                                    {!isPositive && (
                                        <div 
                                            className="absolute right-0 top-1 bottom-1 bg-emerald-500 rounded-l shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                                            style={{ width: `${finalWidth * 2}%` }} // multiply by 2 because container is halved
                                        />
                                    )}
                                </div>
                                
                                {/* Positive Growth (Right side of center - red) */}
                                <div className="w-1/2 relative h-full z-0">
                                    {isPositive && (
                                        <div 
                                            className="absolute left-0 top-1 bottom-1 bg-rose-500 rounded-r shadow-[0_0_15px_rgba(244,63,94,0.3)]"
                                            style={{ width: `${finalWidth * 2}%` }}
                                        />
                                    )}
                                </div>
                            </div>
                            
                            {/* Number Impact */}
                            <div className={`w-16 text-right font-black text-xs flex items-center justify-end gap-1 ${isPositive ? 'text-rose-400' : 'text-emerald-400'}`}>
                                {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                {Math.abs(val).toFixed(2)}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};
