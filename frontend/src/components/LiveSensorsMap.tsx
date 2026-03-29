import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useState } from 'react';
import { MapPin, Activity } from 'lucide-react';

// Dark Mode CartoDB Map style URL
const MAP_THEME_URL = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';

interface SensorPoint {
  id: number;
  lat: number;
  lng: number;
  aqi: number; // 1-5 index
  value: number; // PM2.5 raw value
  city: string;
}

const generateMockSensors = (): SensorPoint[] => {
  const cities = ['London', 'Delhi', 'New York', 'Tokyo', 'Beijing', 'Paris', 'Los Angeles', 'Mumbai', 'Seoul', 'Sydney'];
  const baseLatLongs = [
    [51.5074, -0.1278], [28.6139, 77.2090], [40.7128, -74.0060], [35.6762, 139.6503], 
    [39.9042, 116.4074], [48.8566, 2.3522], [34.0522, -118.2437], [19.0760, 72.8777], 
    [37.5665, 126.9780], [-33.8688, 151.2093]
  ];

  const sensors: SensorPoint[] = [];
  for (let i = 0; i < 50; i++) {
    const baseIdx = Math.floor(Math.random() * baseLatLongs.length);
    const [baseLat, baseLng] = baseLatLongs[baseIdx];
    
    // Spread them out randomly around major cities
    const lat = baseLat + (Math.random() - 0.5) * 5;
    const lng = baseLng + (Math.random() - 0.5) * 5;
    
    // Give Asian cities statistically worse starting points for realistic demo distribution
    const isAsian = lng > 60 && lng < 150 && lat > 10;
    const baseAqi = isAsian ? Math.floor(Math.random() * 3) + 3 : Math.floor(Math.random() * 3) + 1; // 1-5
    
    const rawVal = baseAqi * 20 + Math.random() * 20;

    sensors.push({
      id: i,
      lat,
      lng,
      aqi: Math.min(baseAqi, 5),
      value: rawVal,
      city: cities[baseIdx] + ' Region'
    });
  }
  return sensors;
};

const getAqiColor = (aqi: number) => {
  switch (aqi) {
    case 1: return '#10b981'; // Good (Emerald)
    case 2: return '#eab308'; // Moderate (Yellow)
    case 3: return '#f97316'; // Poor (Orange)
    case 4: return '#ef4444'; // Very Poor (Red)
    case 5: return '#8b5cf6'; // Severe/Hazardous (Purple)
    default: return '#64748b';
  }
};

const getAqiLabel = (aqi: number) => {
  switch (aqi) {
    case 1: return 'Good';
    case 2: return 'Moderate';
    case 3: return 'Poor';
    case 4: return 'Very Poor';
    case 5: return 'Severe';
    default: return 'Unknown';
  }
};

export const LiveSensorsMap = () => {
  const [sensors, setSensors] = useState<SensorPoint[]>([]);

  useEffect(() => {
    setSensors(generateMockSensors());
  }, []);

  return (
    <div className="w-full h-full flex flex-col space-y-6 animate-fade-in pb-20">
      
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
            <h2 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
                Global Sensor Network
            </h2>
            <p className="text-slate-400">Live feed of distributed geographical particulate monitors.</p>
        </div>
        
        <div className="flex items-center gap-3 bg-[#1a1d24]/50 border border-white/5 p-2 rounded-xl backdrop-blur-md">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#0f111a] rounded-lg">
                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                <span className="text-xs font-semibold text-slate-300">Good</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#0f111a] rounded-lg">
                <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                <span className="text-xs font-semibold text-slate-300">Poor</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#0f111a] rounded-lg">
                <div className="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_10px_#a855f7]"></div>
                <span className="text-xs font-semibold text-slate-300">Severe</span>
            </div>
        </div>
      </div>

      <div className="relative w-full h-[600px] rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-[#0a0c10]">
          {/* Map Overlay HUD */}
          <div className="absolute top-4 right-4 z-[400] bg-[#0f111a]/80 backdrop-blur-xl border border-white/10 p-4 rounded-xl shadow-lg w-64 pointer-events-none hidden md:block">
              <div className="flex items-center gap-3 mb-3 border-b border-white/5 pb-3">
                  <Activity className="w-5 h-5 text-indigo-400" />
                  <h4 className="font-bold text-white tracking-wider text-sm">NETWORK STATUS</h4>
              </div>
              <div className="space-y-2 text-xs">
                  <div className="flex justify-between">
                      <span className="text-slate-400">Active Nodes</span>
                      <span className="font-mono text-emerald-400 font-bold">4,192</span>
                  </div>
                  <div className="flex justify-between">
                      <span className="text-slate-400">Global Avg AQI</span>
                      <span className="font-mono text-amber-400 font-bold">114.2</span>
                  </div>
                  <div className="flex justify-between">
                      <span className="text-slate-400">Last Synced</span>
                      <span className="font-mono text-slate-300 font-bold">LIVE</span>
                  </div>
              </div>
          </div>

          <MapContainer 
            center={[20, 0]} 
            zoom={2.5} 
            scrollWheelZoom={true} 
            className="w-full h-full z-[100]"
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://carto.com/">CartoDB</a>'
              url={MAP_THEME_URL}
            />
            {sensors.map((sensor) => (
              <CircleMarker
                key={sensor.id}
                center={[sensor.lat, sensor.lng]}
                pathOptions={{ 
                    fillColor: getAqiColor(sensor.aqi), 
                    color: getAqiColor(sensor.aqi), 
                    weight: 1, 
                    fillOpacity: 0.6 
                }}
                radius={8 + Math.random() * 10}
              >
                <Popup className="aqi-dark-popup">
                    <div className="bg-[#0f111a] text-white p-2 rounded-lg -m-3 min-w-[200px]">
                        <div className="flex items-center gap-2 border-b border-white/10 pb-2 mb-2">
                             <MapPin className="w-4 h-4 text-indigo-400" />
                             <span className="font-bold tracking-wide">{sensor.city}</span>
                        </div>
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-xs text-slate-400">Status</span>
                            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: getAqiColor(sensor.aqi) }}>
                                {getAqiLabel(sensor.aqi)}
                            </span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs text-slate-400">PM2.5 Level</span>
                            <span className="text-lg font-black font-mono tracking-tighter" style={{ color: getAqiColor(sensor.aqi) }}>
                                {sensor.value.toFixed(1)}
                            </span>
                        </div>
                    </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
      </div>

      {/* Global CSS overriding for Leaflet popups so they look perfectly clean in Dark Mode */}
      <style dangerouslySetInnerHTML={{__html: `
        .leaflet-popup-content-wrapper {
            background: #0f111a !important;
            border: 1px border rgba(255,255,255,0.1) !important;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5) !important;
            border-radius: 12px !important;
            padding: 0 !important;
        }
        .leaflet-popup-tip {
            background: #0f111a !important;
        }
        .leaflet-popup-close-button {
            color: #94a3b8 !important;
            right: 8px !important;
            top: 8px !important;
        }
      `}} />
    </div>
  );
};
