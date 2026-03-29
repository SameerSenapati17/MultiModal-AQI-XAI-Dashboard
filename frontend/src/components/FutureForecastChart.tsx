import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface FutureForecastChartProps {
  forecast?: number[][];
}

const POLLUTANTS = ['PM2.5', 'PM10', 'NO2', 'CO', 'SO2'];
const COLORS = ['#818cf8', '#a78bfa', '#f472b6', '#38bdf8', '#34d399'];

export const FutureForecastChart = ({ forecast }: FutureForecastChartProps) => {
  if (!forecast || forecast.length === 0) return null;

  // Format data for recharts
  const chartData = forecast.map((hourData, index) => {
    const dataPoint: any = { hour: `+${index + 1}h` };
    hourData.forEach((val, i) => {
        dataPoint[POLLUTANTS[i]] = Number(val.toFixed(2));
    });
    return dataPoint;
  });

  return (
    <div className="w-full mt-6 bg-[#1a1d24]/50 border border-white/5 rounded-2xl p-6 shadow-inner relative group">
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 to-transparent rounded-2xl pointer-events-none transition-opacity opacity-0 group-hover:opacity-100 duration-500"></div>
      
      <div className="flex items-center justify-between mb-8">
          <div>
              <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.8)] animate-pulse"></span>
                  24-Hour AI Simulation Forecast
              </h3>
              <p className="text-sm text-slate-400 mt-1">Projected trajectory based on current multi-modal input</p>
          </div>
          <span className="text-[10px] font-bold px-2 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded uppercase tracking-wider">
              LSTM Forecast Engine
          </span>
      </div>
      
      <div className="h-64 w-full relative z-10">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={true} />
            <XAxis 
              dataKey="hour" 
              stroke="#64748b" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickMargin={10}
            />
            <YAxis 
              stroke="#64748b" 
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${value}`}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#0f111a', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)', backdropFilter: 'blur(20px)' }}
              itemStyle={{ color: '#e2e8f0', fontSize: '13px', fontWeight: 600, padding: '2px 0' }}
              labelStyle={{ color: '#94a3b8', marginBottom: '8px', fontSize: '12px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '4px' }}
              cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 1, strokeDasharray: '3 3' }}
            />
            {POLLUTANTS.map((pollutant, idx) => (
              <Line 
                key={pollutant} 
                type="monotone" 
                dataKey={pollutant} 
                stroke={COLORS[idx]} 
                strokeWidth={3}
                dot={false}
                activeDot={{ r: 6, strokeWidth: 0, fill: COLORS[idx] }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
