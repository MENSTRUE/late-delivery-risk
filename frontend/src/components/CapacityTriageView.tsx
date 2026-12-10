import { Download, RefreshCw, ShieldAlert } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TriageBatchResponse } from "../types/risk";

interface Props {
  triage: TriageBatchResponse | null;
  capacityPct: number;
  loading: boolean;
  onChangeCapacity: (pct: number) => void;
  onReloadSample: () => void;
  onAddActive: () => void;
}

const CAPACITY_PRESETS = [1, 5, 10, 20];

export function CapacityTriageView({
  triage,
  capacityPct,
  loading,
  onChangeCapacity,
  onReloadSample,
  onAddActive,
}: Props) {
  const exportCsv = () => {
    if (!triage || triage.ranked_orders.length === 0) return;
    const headers = [
      "rank",
      "order_ref",
      "customer_state",
      "risk_score",
      "cohort_percentile",
      "triage_tier",
      "capacity_selected",
      "fixed_threshold_flag",
      "promise_days",
      "price_total",
      "freight_total",
      "freight_ratio",
    ];
    const rows = triage.ranked_orders.map((r) => [
      r.rank,
      r.order_ref ?? "",
      r.customer_state,
      r.risk_score,
      r.cohort_percentile ?? "",
      r.triage_tier,
      r.capacity_selected,
      r.fixed_threshold_flag,
      r.promise_days,
      r.price_total,
      r.freight_total,
      r.freight_ratio,
    ]);
    const csv = [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `late_delivery_triage_top${capacityPct}pct.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const chartData = (triage?.ranked_orders || []).map((r) => ({
    label: `#${r.rank} ${r.customer_state}`,
    score_pct: Number((r.risk_score * 100).toFixed(2)),
    selected: r.capacity_selected,
    fixed: r.fixed_threshold_flag,
  }));

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
              Product Lesson (Verify): Capacity-Budgeted Top-K Queue
            </p>
            <h2 className="text-base font-semibold text-slate-100">
              Daily Fulfillment Triage Queue vs Fixed Validation Threshold
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onAddActive}
              className="rounded-lg border border-orange-500/40 bg-orange-500/15 px-3 py-1.5 text-xs font-medium text-orange-200 hover:bg-orange-500/25 transition"
            >
              Inject Active Simulator Order
            </button>
            <button
              type="button"
              onClick={onReloadSample}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500 disabled:opacity-50 transition"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Reload 40-Order Shift Sample
            </button>
            <button
              type="button"
              onClick={exportCsv}
              disabled={!triage || triage.ranked_orders.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white disabled:opacity-40 transition"
            >
              <Download className="h-3.5 w-3.5" />
              Export Queue CSV
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 rounded-lg border border-line bg-canvas p-4 space-y-2.5">
            <div className="flex items-center justify-between font-mono text-xs">
              <span className="uppercase text-slate-400">Daily Ops Review Capacity</span>
              <span className="text-orange-300 font-semibold tabular-nums">Top {capacityPct}%</span>
            </div>
            <input
              type="range"
              min={1}
              max={30}
              step={1}
              value={capacityPct}
              onChange={(e) => onChangeCapacity(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
            <div className="flex flex-wrap gap-1.5">
              {CAPACITY_PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => onChangeCapacity(p)}
                  className={`rounded border px-2.5 py-0.5 font-mono text-[11px] transition ${
                    capacityPct === p
                      ? "border-orange-500/50 bg-orange-500/15 text-orange-200"
                      : "border-line bg-surface text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Top {p}%
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-3 sm:grid-cols-4 font-mono">
            <div className="rounded-lg border border-line bg-canvas p-3">
              <p className="text-[10px] uppercase text-slate-500">Top-K Selected</p>
              <p className="mt-1 text-xl font-semibold text-orange-300 tabular-nums">
                {triage ? `${triage.capacity_budget_count} / ${triage.total_orders}` : "--"}
              </p>
            </div>
            <div className="rounded-lg border border-line bg-canvas p-3">
              <p className="text-[10px] uppercase text-slate-500">Fixed Thr Flagged</p>
              <p className="mt-1 text-xl font-semibold text-rose-300 tabular-nums">
                {triage ? `${triage.fixed_threshold_flagged_count} / ${triage.total_orders}` : "--"}
              </p>
            </div>
            <div className="rounded-lg border border-line bg-canvas p-3">
              <p className="text-[10px] uppercase text-slate-500">Alert Volume Cut</p>
              <p className="mt-1 text-xl font-semibold text-emerald-300 tabular-nums">
                {triage ? `${triage.alert_reduction_pct >= 0 ? "-" : "+"}${Math.abs(triage.alert_reduction_pct).toFixed(0)}%` : "--"}
              </p>
            </div>
            <div className="rounded-lg border border-line bg-canvas p-3">
              <p className="text-[10px] uppercase text-slate-500">Top-K Cutoff</p>
              <p className="mt-1 text-xl font-semibold text-slate-100 tabular-nums">
                {triage ? `${(triage.cutoff_score * 100).toFixed(2)}%` : "--"}
              </p>
            </div>
          </div>
        </div>

        {chartData.length > 0 && (
          <div className="mt-4 h-48 w-full rounded-lg border border-line bg-canvas p-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke="#64748B"
                  tick={{ fontSize: 10, fontFamily: "JetBrains Mono" }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  stroke="#64748B"
                  tick={{ fontSize: 10, fontFamily: "JetBrains Mono" }}
                  tickFormatter={(v: number) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0F141C",
                    borderColor: "#222C3B",
                    borderRadius: "8px",
                    fontFamily: "JetBrains Mono, monospace",
                    fontSize: "11px",
                  }}
                  formatter={(v: number | string) => [`${v}%`, "Risk Score"]}
                />
                <ReferenceLine
                  y={Number(((triage?.ranked_orders[0]?.fixed_threshold ?? 0.0493) * 100).toFixed(2))}
                  stroke="#F43F5E"
                  strokeDasharray="4 4"
                />
                <Bar dataKey="score_pct" radius={[3, 3, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.selected ? "#F97316" : entry.fixed ? "#475569" : "#1E293B"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-line bg-surface overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <span className="font-mono text-xs text-slate-300">
            Ranked Shift Orders ({triage?.total_orders ?? 0}) | Batch latency: {triage?.inference_ms.toFixed(2) ?? "--"} ms
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
            <ShieldAlert className="h-3.5 w-3.5 text-orange-400" />
            Orange rows enter the Top-{capacityPct}% human verification queue
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-canvas/70 font-mono text-[11px] uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3">Rank</th>
                <th className="px-4 py-3">Order Ref</th>
                <th className="px-4 py-3">State</th>
                <th className="px-4 py-3 text-right">Risk Score</th>
                <th className="px-4 py-3 text-right">Cohort Pct</th>
                <th className="px-4 py-3 text-right">Promise</th>
                <th className="px-4 py-3 text-right">Price / Freight</th>
                <th className="px-4 py-3">Top-{capacityPct}% Action</th>
                <th className="px-4 py-3">Fixed Thr</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line font-mono tabular-nums">
              {(triage?.ranked_orders || []).map((r) => (
                <tr
                  key={`${r.rank}-${r.order_ref}`}
                  className={
                    r.capacity_selected
                      ? "bg-orange-500/10 hover:bg-orange-500/15 transition"
                      : "hover:bg-elevated/60 transition"
                  }
                >
                  <td className="px-4 py-2.5 text-slate-400">#{r.rank}</td>
                  <td className="px-4 py-2.5 text-slate-100 font-semibold">{r.order_ref || "ORDER"}</td>
                  <td className="px-4 py-2.5">
                    <span className="rounded bg-elevated px-1.5 py-0.5 text-sky-300 mr-1.5">
                      {r.customer_state}
                    </span>
                    <span className="font-sans text-slate-400">{r.region}</span>
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold text-orange-300">
                    {(r.risk_score * 100).toFixed(2)}%
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-300">
                    {r.cohort_percentile !== null ? `P${r.cohort_percentile.toFixed(1)}` : "n/a"}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-300">{r.promise_days}d</td>
                  <td className="px-4 py-2.5 text-right text-slate-400">
                    R${r.price_total.toFixed(0)} / R${r.freight_total.toFixed(0)}
                  </td>
                  <td className="px-4 py-2.5">
                    {r.capacity_selected ? (
                      <span className="rounded border border-orange-500/40 bg-orange-500/20 px-2 py-0.5 text-[10px] font-semibold text-orange-200">
                        VERIFY QUEUE
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-500">STANDARD</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    {r.fixed_threshold_flag ? (
                      <span className="text-[10px] text-rose-400">FLAGGED</span>
                    ) : (
                      <span className="text-[10px] text-emerald-400">PASS</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
