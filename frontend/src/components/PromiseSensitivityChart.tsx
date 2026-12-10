import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SensitivityResponse } from "../types/risk";

interface Props {
  sensitivity: SensitivityResponse | null;
  currentPromiseDays: number;
  fixedThreshold: number;
  onSelectPromiseDays: (days: number) => void;
}

export function PromiseSensitivityChart({
  sensitivity,
  currentPromiseDays,
  fixedThreshold,
  onSelectPromiseDays,
}: Props) {
  if (!sensitivity) {
    return (
      <div className="rounded-xl border border-line bg-surface p-5 text-xs font-mono text-slate-400">
        Computing promise-window sensitivity curve via /api/v1/predict/sensitivity...
      </div>
    );
  }

  const data = sensitivity.promise_curve.map((p) => ({
    promise_days: p.promise_days,
    risk_pct: Number((p.risk_score * 100).toFixed(2)),
    percentile: p.cohort_percentile,
    tier: p.triage_tier,
  }));

  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            Promise-Window Counterfactual Curve (Live Batch Inference)
          </p>
          <h3 className="text-sm font-semibold text-slate-100">
            Risk Score Sensitivity Across Promised Delivery Days (4d to 44d)
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <span className="rounded border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-rose-300">
            Highest State: {sensitivity.highest_risk_state.uf} (
            {(sensitivity.highest_risk_state.risk_score * 100).toFixed(1)}%)
          </span>
          <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
            Lowest State: {sensitivity.lowest_risk_state.uf} (
            {(sensitivity.lowest_risk_state.risk_score * 100).toFixed(1)}%)
          </span>
          <span className="rounded border border-line bg-elevated px-2 py-0.5 text-slate-300">
            {sensitivity.inference_ms.toFixed(1)} ms
          </span>
        </div>
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
            onClick={(state) => {
              const payload = state?.activeLabel;
              if (typeof payload === "number") {
                onSelectPromiseDays(payload);
              }
            }}
          >
            <defs>
              <linearGradient id="riskFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F97316" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#F97316" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
            <XAxis
              dataKey="promise_days"
              stroke="#64748B"
              tick={{ fontSize: 11, fontFamily: "JetBrains Mono" }}
              tickFormatter={(v: number) => `${v}d`}
            />
            <YAxis
              stroke="#64748B"
              tick={{ fontSize: 11, fontFamily: "JetBrains Mono" }}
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
              formatter={(value: number | string) => [`${value}%`, "Risk Score"]}
              labelFormatter={(label: number | string) => `Promised Window: ${label} days`}
            />
            <ReferenceLine
              y={Number((fixedThreshold * 100).toFixed(2))}
              stroke="#F43F5E"
              strokeDasharray="4 4"
              label={{
                value: `Val F1 Thr (${(fixedThreshold * 100).toFixed(1)}%)`,
                position: "insideTopRight",
                fill: "#FB7185",
                fontSize: 10,
                fontFamily: "JetBrains Mono",
              }}
            />
            <ReferenceLine
              x={currentPromiseDays}
              stroke="#38BDF8"
              strokeDasharray="3 3"
            />
            <Area
              type="monotone"
              dataKey="risk_pct"
              stroke="#F97316"
              strokeWidth={2.2}
              fill="url(#riskFill)"
              activeDot={{ r: 5, fill: "#38BDF8", stroke: "#080B10", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-2 font-mono text-[11px] text-slate-500">
        Click anywhere on the curve to adjust promise_days. Blue vertical line marks active order promise ({currentPromiseDays} days).
      </p>
    </div>
  );
}
