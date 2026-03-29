export interface CounterfactualItem {
  pollutant: string;
  direction: 'increase' | 'decrease';
  change_pct: number;
  aqi_impact: number;
  result_class: string;
  text: string;
}

export interface RegionContribution {
  region_id: number;
  label: string;
  semantic_tag: string;
  percentage: number;
  mean_activation: number;
  row: number;
  col: number;
}

export interface ExplanationConfidenceData {
  overall: number;
  gradcam_sharpness: number;
  shap_consistency: number;
  grade: 'High' | 'Medium' | 'Low';
}

export interface TemporalInsight {
  type: 'spike' | 'stabilization';
  hour: number;
  pollutant: string;
  magnitude?: number;
  text: string;
}

export interface FeatureInteraction {
  pollutant_a: string;
  pollutant_b: string;
  correlation: number;
  impact_score: number;
  relationship: 'synergistic' | 'antagonistic' | 'independent';
  text: string;
}

export interface AQIBreakdownItem {
  pollutant: string;
  percentage: number;
  raw_value: number;
  normalized: number;
  sub_index: number;
}

export interface AnomalyItem {
  pollutant: string;
  z_score: number;
  current_value: number;
  mean_24h: number;
  std_24h: number;
  severity: 'critical' | 'warning';
  direction: 'spike' | 'drop';
  text: string;
}

export interface BranchConfidence {
  cnn_confidence: number;
  lstm_confidence: number;
  cnn_contribution_pct: number;
  lstm_contribution_pct: number;
  fusion_confidence: number;
  model_agreement: number;
  cnn_predicted_class: string;
  lstm_predicted_class: string;
  fusion_predicted_class: string;
}

export interface LimeData {
  grid: number[][];
  grid_size: number;
  baseline_confidence: number;
  baseline_class: string;
}

export interface PredictionResult {
  id: string;
  timestamp: Date;
  aqi_class: string;
  confidence: number;
  feature_importance?: number[];
  forecast?: number[][];
  imageUrl?: string;
  imageFile?: File;
  heatmapUrl?: string;
  // Advanced explainability
  counterfactual_text?: CounterfactualItem[];
  aqi_breakdown?: AQIBreakdownItem[];
  anomalies?: AnomalyItem[];
  temporal_insights?: TemporalInsight[];
  feature_interactions?: FeatureInteraction[];
  branch_confidence?: BranchConfidence;
  // Explain endpoint data
  region_contributions?: RegionContribution[];
  explanation_confidence?: ExplanationConfidenceData;
  lime_data?: LimeData;
}

export interface AQIClassInfo {
  label: string;
  color: string;
  bgColor: string;
  textColor: string;
}

export interface ToastMessage {
  id: string;
  type: 'error' | 'success' | 'info';
  message: string;
  details?: string;
}
