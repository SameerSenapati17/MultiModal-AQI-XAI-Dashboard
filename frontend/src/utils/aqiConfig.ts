import { AQIClassInfo } from '../types';

export const AQI_CLASSES: Record<string, AQIClassInfo> = {
  Good: {
    label: 'Good',
    color: '#10b981',
    bgColor: 'bg-green-500/20',
    textColor: 'text-green-400',
  },
  Moderate: {
    label: 'Moderate',
    color: '#eab308',
    bgColor: 'bg-yellow-500/20',
    textColor: 'text-yellow-400',
  },
  Poor: {
    label: 'Poor',
    color: '#f97316',
    bgColor: 'bg-orange-500/20',
    textColor: 'text-orange-400',
  },
  'Very Poor': {
    label: 'Very Poor',
    color: '#ef4444',
    bgColor: 'bg-red-500/20',
    textColor: 'text-red-400',
  },
  Severe: {
    label: 'Severe',
    color: '#a855f7',
    bgColor: 'bg-purple-500/20',
    textColor: 'text-purple-400',
  },
  Hazardous: {
    label: 'Hazardous',
    color: '#7f1d1d',
    bgColor: 'bg-red-900/20',
    textColor: 'text-red-900',
  },
};

export const getAQIClassInfo = (aqiClass: string): AQIClassInfo => {
  return AQI_CLASSES[aqiClass] || AQI_CLASSES.Good;
};
