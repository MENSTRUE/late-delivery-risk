import type {
  AnalyticsOverview,
  BrazilStateItem,
  CheckoutOrderRequest,
  HealthResponse,
  OrderRiskResponse,
  SensitivityResponse,
  TriageBatchResponse,
} from "../types/risk";

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ||
  "http://localhost:8000";

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const payload = await res.json();
      if (typeof payload?.detail === "string") {
        detail = payload.detail;
      } else if (Array.isArray(payload?.detail) && payload.detail[0]?.msg) {
        detail = payload.detail[0].msg;
      }
    } catch {
      // ignore non-json error body
    }
    throw new Error(detail);
  }
  return (await res.json()) as T;
}

export const riskApi = {
  health: () => requestJson<HealthResponse>("/health"),
  states: () => requestJson<{ count: number; states: BrazilStateItem[] }>("/api/v1/states"),
  predict: (payload: CheckoutOrderRequest) =>
    requestJson<OrderRiskResponse>("/api/v1/predict", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  sensitivity: (payload: CheckoutOrderRequest) =>
    requestJson<SensitivityResponse>("/api/v1/predict/sensitivity", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  triageBatch: (capacityPct: number, items: CheckoutOrderRequest[]) =>
    requestJson<TriageBatchResponse>("/api/v1/triage/batch", {
      method: "POST",
      body: JSON.stringify({ capacity_pct: capacityPct, items }),
    }),
  triageSample: (capacityPct: number, limit = 40) =>
    requestJson<TriageBatchResponse>(
      `/api/v1/triage/sample?capacity_pct=${capacityPct}&limit=${limit}`
    ),
  analyticsOverview: () => requestJson<AnalyticsOverview>("/api/v1/analytics/overview"),
};
