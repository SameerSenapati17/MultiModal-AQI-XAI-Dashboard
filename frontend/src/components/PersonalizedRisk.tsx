import { useState, useEffect } from 'react';
import { User, Heart, Timer, Shield } from 'lucide-react';

interface PersonalizedRiskProps {
  aqiClass: string;
}

type UserProfile = 'Normal' | 'Athlete' | 'Children' | 'Elderly' | 'Asthmatic';

interface RiskResult {
  level: 'LOW' | 'MODERATE' | 'HIGH' | 'VERY HIGH' | 'CRITICAL';
  color: string;
  bgColor: string;
  borderColor: string;
  exposureMinutes: number;
  multiplier: number;
  advice: string;
}

const PROFILE_MULTIPLIERS: Record<UserProfile, number> = {
  Normal: 1.0,
  Athlete: 1.3,      // Higher breathing rate
  Children: 2.0,     // More vulnerable
  Elderly: 1.8,      // Weaker respiratory
  Asthmatic: 3.0,    // Most sensitive
};

const BASE_EXPOSURE_MINUTES: Record<string, number> = {
  'Good': 480,        // 8 hours
  'Moderate': 360,    // 6 hours
  'Poor': 120,        // 2 hours
  'Very Poor': 45,    // 45 minutes
  'Severe': 15,       // 15 minutes
  'Hazardous': 0,     // 0 minutes
};

function computeRisk(aqiClass: string, profile: UserProfile): RiskResult {
  const multiplier = PROFILE_MULTIPLIERS[profile];
  const baseExposure = BASE_EXPOSURE_MINUTES[aqiClass] ?? 240;
  const adjustedExposure = Math.max(0, Math.round(baseExposure / multiplier));
  
  // Risk level based on adjusted exposure
  let level: RiskResult['level'];
  let color: string, bgColor: string, borderColor: string, advice: string;
  
  if (adjustedExposure >= 360) {
    level = 'LOW';
    color = 'text-emerald-400';
    bgColor = 'bg-emerald-500/15';
    borderColor = 'border-emerald-500/30';
    advice = 'Safe for all outdoor activities. Enjoy the fresh air!';
  } else if (adjustedExposure >= 120) {
    level = 'MODERATE';
    color = 'text-amber-400';
    bgColor = 'bg-amber-500/15';
    borderColor = 'border-amber-500/30';
    advice = 'Generally safe. Take breaks during intense physical activity.';
  } else if (adjustedExposure >= 30) {
    level = 'HIGH';
    color = 'text-orange-400';
    bgColor = 'bg-orange-500/15';
    borderColor = 'border-orange-500/30';
    advice = 'Limit outdoor activity. Wear masks in exposed areas.';
  } else if (adjustedExposure >= 5) {
    level = 'VERY HIGH';
    color = 'text-rose-400';
    bgColor = 'bg-rose-500/15';
    borderColor = 'border-rose-500/30';
    advice = 'Avoid outdoor activity. Stay indoors with air purification.';
  } else {
    level = 'CRITICAL';
    color = 'text-red-500';
    bgColor = 'bg-red-500/15';
    borderColor = 'border-red-500/30';
    advice = '🚨 EMERGENCY: Do not go outdoors. Seal windows. Run air purifier.';
  }
  
  return { level, color, bgColor, borderColor, exposureMinutes: adjustedExposure, multiplier, advice };
}

const PROFILE_ICONS: Record<UserProfile, string> = {
  Normal: '🧑',
  Athlete: '🏃',
  Children: '👶',
  Elderly: '👴',
  Asthmatic: '🫁',
};

export const PersonalizedRisk = ({ aqiClass }: PersonalizedRiskProps) => {
  const [profile, setProfile] = useState<UserProfile>('Normal');
  const [risk, setRisk] = useState<RiskResult>(computeRisk(aqiClass, 'Normal'));

  useEffect(() => {
    setRisk(computeRisk(aqiClass, profile));
  }, [aqiClass, profile]);

  const formatTime = (minutes: number): string => {
    if (minutes === 0) return '0 min';
    if (minutes >= 480) return '8+ hours';
    if (minutes >= 60) return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
    return `${minutes} min`;
  };

  return (
    <div className="p-6 bg-gradient-to-br from-[#1a1d24]/80 to-[#12141a]/80 backdrop-blur-sm rounded-2xl border border-sky-500/20 shadow-inner relative overflow-hidden group transition-all duration-500 hover:border-sky-500/40">
      <div className="absolute top-0 right-0 w-40 h-40 bg-sky-500/5 rounded-full blur-[60px] -mr-10 -mt-10 pointer-events-none" />

      <div className="flex items-center gap-3 mb-5 relative">
        <div className="p-2.5 bg-sky-500/20 rounded-xl border border-sky-500/30 shadow-[0_0_15px_rgba(14,165,233,0.15)]">
          <User className="w-5 h-5 text-sky-400" />
        </div>
        <div>
          <h3 className="font-bold text-white tracking-tight">Personalized Risk Profile</h3>
          <p className="text-xs text-slate-400 mt-0.5">Health impact adjusted to your vulnerability</p>
        </div>
      </div>

      {/* Profile Selector */}
      <div className="flex flex-wrap gap-2 mb-5 relative">
        {(Object.keys(PROFILE_MULTIPLIERS) as UserProfile[]).map((p) => (
          <button
            key={p}
            onClick={() => setProfile(p)}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all duration-300 border ${
              profile === p
                ? 'bg-sky-500/20 text-sky-300 border-sky-500/40 shadow-[0_0_10px_rgba(14,165,233,0.15)]'
                : 'bg-slate-800/50 text-slate-400 border-white/5 hover:border-sky-500/20 hover:text-slate-300'
            }`}
          >
            <span className="mr-1.5">{PROFILE_ICONS[p]}</span>
            {p}
          </button>
        ))}
      </div>

      {/* Risk Card */}
      <div className={`p-5 rounded-xl ${risk.bgColor} border ${risk.borderColor} transition-all duration-500`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Shield className={`w-6 h-6 ${risk.color}`} />
            <div>
              <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Risk Level</p>
              <p className={`text-2xl font-black ${risk.color}`}>{risk.level}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Vulnerability</p>
            <p className="text-lg font-black text-slate-200">{risk.multiplier}x</p>
          </div>
        </div>

        <p className="text-sm text-slate-300 mb-4 leading-relaxed">{risk.advice}</p>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-[#0f111a]/50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Timer className="w-3.5 h-3.5 text-sky-400" />
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Safe Exposure</span>
            </div>
            <p className={`text-lg font-black ${risk.color}`}>{formatTime(risk.exposureMinutes)}</p>
          </div>
          <div className="p-3 bg-[#0f111a]/50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Heart className="w-3.5 h-3.5 text-rose-400" />
              <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Profile</span>
            </div>
            <p className="text-lg font-black text-slate-200">{PROFILE_ICONS[profile]} {profile}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
