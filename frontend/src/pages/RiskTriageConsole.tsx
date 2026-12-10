import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Layers,
  Map,
  Plus,
  ShieldAlert,
} from "lucide-react";
import { AuditBenchView } from "../components/AuditBenchView";
import { BrazilRiskCartogram } from "../components/BrazilRiskCartogram";
import { CapacityTriageView } from "../components/CapacityTriageView";
import { PromiseSensitivityChart } from "../components/PromiseSensitivityChart";
import { useRiskConsole } from "../hooks/useRiskConsole";
import type { CheckoutOrderRequest } from "../types/risk";

type TabId = "simulator" | "triage" | "audit";

const SCENARIO_PRESETS: Array<{ label: string; order: CheckoutOrderRequest }> = [
  {
    label: "SP Local Express",
    order: {
      item_count: 1,
      price_total: 129.9,
      freight_total: 15.2,
      seller_count: 1,
      product_count: 1,
      promise_days: 10,
      purchase_hour: 11,
      purchase_weekday: 1,
      purchase_month: 7,
      customer_state: "SP",
      order_ref: "PRESET-SP",
    },
  },
  {
    label: "RJ Multi-Seller",
    order: {
      item_count: 3,
      price_total: 410.0,
      freight_total: 64.5,
      seller_count: 2,
      product_count: 3,
      promise_days: 14,
      purchase_hour: 19,
      purchase_weekday: 4,
      purchase_month: 3,
      customer_state: "RJ",
      order_ref: "PRESET-RJ",
    },
  },
  {
    label: "BA Long-Haul Tight",
    order: {
      item_count: 2,
      price_total: 195.0,
      freight_total: 52.0,
      seller_count: 1,
      product_count: 2,
      promise_days: 12,
      purchase_hour: 21,
      purchase_weekday: 0,
      purchase_month: 4,
      customer_state: "BA",
      order_ref: "PRESET-BA",
    },
  },
  {
    label: "AL High Freight Ratio",
    order: {
      item_count: 1,
      price_total: 68.0,
      freight_total: 49.0,
      seller_count: 1,
      product_count: 1,
      promise_days: 18,
      purchase_hour: 16,
      purchase_weekday: 5,
      purchase_month: 8,
      customer_state: "AL",
      order_ref: "PRESET-AL",
    },
  },
];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function tierBadgeStyle(tier: string): string {
  if (tier.includes("TOP_1")) return "border-rose-500/50 bg-rose-500/20 text-rose-200";
  if (tier.includes("TOP_5")) return "border-orange-500/50 bg-orange-500/20 text-orange-200";
  if (tier.includes("TOP_10")) return "border-amber-500/50 bg-amber-500/20 text-amber-200";
  if (tier.includes("TOP_20")) return "border-sky-500/40 bg-sky-500/15 text-sky-200";
  return "border-emerald-500/40 bg-emerald-500/15 text-emerald-200";
}

export function RiskTriageConsole() {
  const [activeTab, setActiveTab] = useState<TabId>("simulator");
  const c = useRiskConsole();

  const freightRatio =
    c.order.price_total + c.order.freight_total > 0
      ? c.order.freight_total / (c.order.price_total + c.order.freight_total)
      : 0;

  return (
    <div className="min-h-screen bg-canvas text-slate-100">
      <header className="sticky top-0 z-20 border-b border-line bg-canvas/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-orange-500/40 bg-orange-500/10 font-mono text-xs font-bold text-orange-400">
              54
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold tracking-tight text-white">
                  LateDelivery Risk
                </h1>
                <span className="rounded border border-line bg-elevated px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-300">
                  Olist Checkout Triage
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Pre-Fulfillment Risk Ranking & Capacity-Budgeted Operations Console
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-1 rounded-lg border border-line bg-surface p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab("simulator")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                activeTab === "simulator"
                  ? "bg-elevated text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Map className="h-3.5 w-3.5 text-orange-400" />
              Checkout Risk Radar
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("triage")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                activeTab === "triage"
                  ? "bg-elevated text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Layers className="h-3.5 w-3.5 text-sky-400" />
              Capacity Triage Queue ({c.triageResult?.total_orders ?? 0})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("audit")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                activeTab === "audit"
                  ? "bg-elevated text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5 text-emerald-400" />
              Drift & Audit Bench
            </button>
          </nav>

          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span
              className={`h-2 w-2 rounded-full ${
                c.health?.model_loaded ? "bg-emerald-400" : "bg-rose-500"
              }`}
            />
            <span className="text-slate-300">
              {c.loadingInit
                ? "CONNECTING..."
                : c.health?.model_loaded
                  ? `MODEL: ${c.health.champion_name.toUpperCase()}`
                  : "API OFFLINE"}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 py-5 space-y-5">
        {c.error && (
          <div className="flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
            <div>
              <p className="font-semibold">Inference Service Error</p>
              <p className="mt-0.5 text-rose-300/90">
                {c.error}. Ensure FastAPI backend is running on port 8000 with models/champion.joblib present.
              </p>
            </div>
          </div>
        )}

        {activeTab === "simulator" && (
          <>
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
              <div className="xl:col-span-7">
                <BrazilRiskCartogram
                  radar={c.sensitivity?.state_radar || []}
                  selectedUf={c.order.customer_state}
                  onSelectUf={(uf) => c.updateOrderField("customer_state", uf)}
                />
              </div>

              <div className="xl:col-span-5 flex flex-col gap-4">
                <div className="rounded-xl border border-line bg-surface p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      Uncalibrated Ranking Score
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-400">
                      <Activity className="h-3 w-3 text-orange-400" />
                      {c.loadingScore
                        ? "Scoring..."
                        : c.prediction
                          ? `${c.prediction.inference_ms.toFixed(2)} ms`
                          : "Idle"}
                    </span>
                  </div>

                  <div className="mt-3 flex items-end justify-between gap-4 border-b border-line pb-4">
                    <div>
                      <p className="font-mono text-4xl font-semibold tabular-nums text-white">
                        {c.prediction ? `${(c.prediction.risk_score * 100).toFixed(2)}%` : "--"}
                      </p>
                      <p className="mt-1 font-mono text-xs text-slate-400">
                        {c.prediction
                          ? `${c.prediction.customer_state} (${c.prediction.state_name}) - ${c.prediction.region}`
                          : "Select order parameters"}
                      </p>
                    </div>
                    {c.prediction && (
                      <span
                        className={`rounded-md border px-2.5 py-1 font-mono text-xs font-semibold ${tierBadgeStyle(
                          c.prediction.triage_tier
                        )}`}
                      >
                        {c.prediction.triage_tier.replace(/_/g, " ")}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-3 font-mono text-xs">
                    <div className="rounded-lg border border-line bg-canvas px-3 py-2">
                      <p className="text-[10px] uppercase text-slate-500">Cohort Percentile</p>
                      <p className="mt-0.5 text-sm font-semibold text-sky-300 tabular-nums">
                        {c.prediction?.cohort_percentile !== null && c.prediction?.cohort_percentile !== undefined
                          ? `P${c.prediction.cohort_percentile.toFixed(1)} (Top ${(100 - c.prediction.cohort_percentile).toFixed(1)}%)`
                          : "n/a"}
                      </p>
                    </div>
                    <div className="rounded-lg border border-line bg-canvas px-3 py-2">
                      <p className="text-[10px] uppercase text-slate-500">Fixed Val Thr (4.93%)</p>
                      <p
                        className={`mt-0.5 text-sm font-semibold ${
                          c.prediction?.fixed_threshold_flag ? "text-rose-300" : "text-emerald-300"
                        }`}
                      >
                        {c.prediction
                          ? c.prediction.fixed_threshold_flag
                            ? "FLAGGED (DRIFT PRONE)"
                            : "BELOW THRESHOLD"
                          : "--"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-start gap-2 rounded-md border border-line bg-canvas/80 px-3 py-2 text-[11px] text-slate-400">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400 mt-0.5" />
                    <span>
                      Score is an uncalibrated ranking signal; prioritize orders by Top-K capacity queue rather than raw probability.
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-line bg-surface p-5 space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {SCENARIO_PRESETS.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => c.setOrder(p.order)}
                        className="rounded border border-line bg-canvas px-2.5 py-1 font-mono text-[11px] text-slate-300 hover:border-orange-500/50 hover:text-orange-200 transition"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-mono text-[11px] uppercase text-slate-400 mb-1">
                        Customer State (UF)
                      </label>
                      <select
                        value={c.order.customer_state}
                        onChange={(e) => c.updateOrderField("customer_state", e.target.value)}
                        className="w-full rounded-md border border-line bg-elevated px-2.5 py-2 font-mono text-xs text-slate-100 focus:border-orange-400 focus:outline-none"
                      >
                        {c.states.map((s) => (
                          <option key={s.uf} value={s.uf}>
                            {s.uf} - {s.name} ({s.region})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] uppercase text-slate-400 mb-1">
                        Checkout Month (1-12)
                      </label>
                      <select
                        value={c.order.purchase_month}
                        onChange={(e) => c.updateOrderField("purchase_month", Number(e.target.value))}
                        className="w-full rounded-md border border-line bg-elevated px-2.5 py-2 font-mono text-xs text-slate-100 focus:border-orange-400 focus:outline-none"
                      >
                        {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                          <option key={m} value={m}>
                            Month {String(m).padStart(2, "0")}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between font-mono text-[11px]">
                      <span className="uppercase text-slate-400">Promised Delivery Window</span>
                      <span className="text-orange-300 font-semibold tabular-nums">
                        {c.order.promise_days} days
                      </span>
                    </div>
                    <input
                      type="range"
                      min={4}
                      max={45}
                      step={1}
                      value={c.order.promise_days}
                      onChange={(e) => c.updateOrderField("promise_days", Number(e.target.value))}
                      className="w-full cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <div className="flex justify-between font-mono text-[11px]">
                        <span className="text-slate-400">Price (BRL)</span>
                        <span className="text-slate-200 tabular-nums">R$ {c.order.price_total.toFixed(0)}</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={1500}
                        step={10}
                        value={c.order.price_total}
                        onChange={(e) => c.updateOrderField("price_total", Number(e.target.value))}
                        className="w-full cursor-pointer"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between font-mono text-[11px]">
                        <span className="text-slate-400">Freight (BRL)</span>
                        <span className="text-slate-200 tabular-nums">
                          R$ {c.order.freight_total.toFixed(0)} ({(freightRatio * 100).toFixed(0)}%)
                        </span>
                      </div>
                      <input
                        type="range"
                        min={5}
                        max={220}
                        step={1}
                        value={c.order.freight_total}
                        onChange={(e) => c.updateOrderField("freight_total", Number(e.target.value))}
                        className="w-full cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2 font-mono text-xs">
                    <div>
                      <label className="block text-[10px] uppercase text-slate-500 mb-1">Items</label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={c.order.item_count}
                        onChange={(e) => c.updateOrderField("item_count", Math.max(1, Number(e.target.value)))}
                        className="w-full rounded border border-line bg-canvas px-2 py-1.5 text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase text-slate-500 mb-1">Sellers</label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={c.order.seller_count}
                        onChange={(e) => c.updateOrderField("seller_count", Math.max(1, Number(e.target.value)))}
                        className="w-full rounded border border-line bg-canvas px-2 py-1.5 text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase text-slate-500 mb-1">Hour</label>
                      <input
                        type="number"
                        min={0}
                        max={23}
                        value={c.order.purchase_hour}
                        onChange={(e) =>
                          c.updateOrderField("purchase_hour", Math.max(0, Math.min(23, Number(e.target.value))))
                        }
                        className="w-full rounded border border-line bg-canvas px-2 py-1.5 text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase text-slate-500 mb-1">Day</label>
                      <select
                        value={c.order.purchase_weekday}
                        onChange={(e) => c.updateOrderField("purchase_weekday", Number(e.target.value))}
                        className="w-full rounded border border-line bg-canvas px-1.5 py-1.5 text-slate-100"
                      >
                        {WEEKDAYS.map((d, idx) => (
                          <option key={d} value={idx}>
                            {d}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        c.addActiveOrderToQueue();
                        setActiveTab("triage");
                      }}
                      disabled={!c.prediction}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-orange-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-orange-400 disabled:opacity-40 transition"
                    >
                      <Plus className="h-4 w-4" />
                      Send Order to Capacity Triage Queue
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <PromiseSensitivityChart
              sensitivity={c.sensitivity}
              currentPromiseDays={c.order.promise_days}
              fixedThreshold={c.health?.fixed_threshold ?? 0.049348}
              onSelectPromiseDays={(days) => c.updateOrderField("promise_days", days)}
            />
          </>
        )}

        {activeTab === "triage" && (
          <CapacityTriageView
            triage={c.triageResult}
            capacityPct={c.capacityPct}
            loading={c.loadingTriage}
            onChangeCapacity={c.updateCapacityPct}
            onReloadSample={c.reloadSampleShift}
            onAddActive={c.addActiveOrderToQueue}
          />
        )}

        {activeTab === "audit" && <AuditBenchView analytics={c.analytics} />}
      </main>
    </div>
  );
}
