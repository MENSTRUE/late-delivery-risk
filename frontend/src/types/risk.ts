export interface BrazilStateItem {
  uf: string;
  name: string;
  region: string;
  col: number;
  row: number;
}

export interface CheckoutOrderRequest {
  item_count: number;
  price_total: number;
  freight_total: number;
  seller_count: number;
  product_count: number;
  promise_days: number;
  purchase_hour: number;
  purchase_weekday: number;
  purchase_month: number;
  customer_state: string;
  order_ref?: string | null;
}

export interface OrderRiskResponse {
  order_ref: string | null;
  customer_state: string;
  state_name: string;
  region: string;
  risk_score: number;
  cohort_percentile: number | null;
  triage_tier: string;
  fixed_threshold: number;
  fixed_threshold_flag: boolean;
  freight_ratio: number;
  promise_days: number;
  price_total: number;
  freight_total: number;
  item_count: number;
  seller_count: number;
  product_count: number;
  purchase_hour: number;
  purchase_weekday: number;
  purchase_month: number;
  state_historical_error: Record<string, unknown> | null;
  model_name: string;
  inference_ms: number;
  score_disclosure: string;
}

export interface SensitivityPoint {
  promise_days: number;
  risk_score: number;
  cohort_percentile: number | null;
  triage_tier: string;
}

export interface StateRiskPoint {
  uf: string;
  name: string;
  region: string;
  col: number;
  row: number;
  risk_score: number;
  cohort_percentile: number | null;
  triage_tier: string;
  historical_error_rate: number | null;
  historical_late_rate: number | null;
  historical_n: number | null;
}

export interface SensitivityResponse {
  promise_curve: SensitivityPoint[];
  state_radar: StateRiskPoint[];
  highest_risk_state: StateRiskPoint;
  lowest_risk_state: StateRiskPoint;
  inference_ms: number;
}

export interface RankedTriageItem extends OrderRiskResponse {
  rank: number;
  capacity_selected: boolean;
}

export interface TriageBatchResponse {
  total_orders: number;
  capacity_pct: number;
  capacity_budget_count: number;
  fixed_threshold_flagged_count: number;
  alert_reduction_pct: number;
  mean_risk_score: number;
  cutoff_score: number;
  inference_ms: number;
  ranked_orders: RankedTriageItem[];
}

export interface HealthResponse {
  status: string;
  model_loaded: boolean;
  champion_name: string;
  feature_count: number;
  fixed_threshold: number;
  reference_cohort_size: number;
  state_error_rows: number;
}

export interface AnalyticsOverview {
  champion: Record<string, unknown> | null;
  test_metrics: Record<string, number> | null;
  test_uncertainty: Record<string, unknown> | null;
  split_summary: Record<string, unknown> | null;
  evaluation_protocol: Record<string, unknown> | null;
  export_verification: Record<string, unknown> | null;
  feature_contract: {
    features?: string[];
    forbidden?: string[];
    forbidden_columns?: string[];
  } | null;
  validation_results: Array<Record<string, unknown>>;
  capacity_metrics: Array<Record<string, unknown>>;
  state_error_analysis: Array<Record<string, unknown>>;
  validation_importance: Array<Record<string, unknown>>;
  rolling_validation: Array<Record<string, unknown>>;
}
