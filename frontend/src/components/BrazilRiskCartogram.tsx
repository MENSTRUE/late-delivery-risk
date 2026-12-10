import { useMemo, useState } from "react";
import type { StateRiskPoint } from "../types/risk";

interface Props {
  radar: StateRiskPoint[];
  selectedUf: string;
  onSelectUf: (uf: string) => void;
}

type ColorMode = "live_risk" | "historical_error";

function heatColor(ratio: number): { fill: string; stroke: string; text: string } {
  if (ratio >= 0.8) {
    return { fill: "rgba(244, 63, 94, 0.34)", stroke: "#FB7185", text: "#FFE4E6" };
  }
  if (ratio >= 0.58) {
    return { fill: "rgba(249, 115, 22, 0.30)", stroke: "#FB923C", text: "#FFEDD5" };
  }
  if (ratio >= 0.35) {
    return { fill: "rgba(234, 179, 8, 0.22)", stroke: "#FACC15", text: "#FEF9C3" };
  }
  return { fill: "rgba(16, 185, 129, 0.18)", stroke: "#34D399", text: "#D1FAE5" };
}

export function BrazilRiskCartogram({ radar, selectedUf, onSelectUf }: Props) {
  const [mode, setMode] = useState<ColorMode>("live_risk");
  const [hovered, setHovered] = useState<StateRiskPoint | null>(null);

  const bounds = useMemo(() => {
    if (radar.length === 0) return { min: 0, max: 1 };
    const vals = radar.map((s) =>
      mode === "live_risk" ? s.risk_score : (s.historical_error_rate ?? 0)
    );
    return {
      min: Math.min(...vals),
      max: Math.max(...vals),
    };
  }, [radar, mode]);

  const span = Math.max(1e-6, bounds.max - bounds.min);
  const tileW = 76;
  const tileH = 56;
  const gap = 8;
  const padX = 22;
  const padY = 18;
  const svgW = padX * 2 + 7 * tileW + 6 * gap;
  const svgH = padY * 2 + 7 * tileH + 6 * gap;

  return (
    <div className="rounded-xl border border-line bg-surface overflow-hidden flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
            27-State Regional Risk Cartogram
          </p>
          <h2 className="text-sm font-semibold text-slate-100">
            Brazil UF Geographic Sensitivity Radar
          </h2>
        </div>

        <div className="inline-flex rounded-lg border border-line bg-canvas p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setMode("live_risk")}
            className={`rounded-md px-2.5 py-1 font-medium transition ${
              mode === "live_risk"
                ? "bg-orange-500/20 text-orange-300 border border-orange-500/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Live Model Risk
          </button>
          <button
            type="button"
            onClick={() => setMode("historical_error")}
            className={`rounded-md px-2.5 py-1 font-medium transition ${
              mode === "historical_error"
                ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Fixed-Threshold Error
          </button>
        </div>
      </div>

      <div className="bg-[#070A0F] p-3 select-none">
        {radar.length === 0 ? (
          <div className="py-16 text-center text-xs text-slate-500 font-mono">
            Awaiting live 27-state radar inference from FastAPI...
          </div>
        ) : (
          <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto block max-h-[430px] mx-auto">
            {radar.map((s) => {
              const x = padX + s.col * (tileW + gap);
              const y = padY + s.row * (tileH + gap);
              const val = mode === "live_risk" ? s.risk_score : (s.historical_error_rate ?? 0);
              const norm = (val - bounds.min) / span;
              const palette = heatColor(norm);
              const isSelected = s.uf === selectedUf;
              const isHover = hovered?.uf === s.uf;

              const displayNum =
                mode === "live_risk"
                  ? `${(s.risk_score * 100).toFixed(1)}%`
                  : s.historical_error_rate !== null
                    ? `${(s.historical_error_rate * 100).toFixed(0)}%`
                    : "n/a";

              return (
                <g
                  key={s.uf}
                  transform={`translate(${x}, ${y})`}
                  onClick={() => onSelectUf(s.uf)}
                  onMouseEnter={() => setHovered(s)}
                  onMouseLeave={() => setHovered(null)}
                  className="cursor-pointer"
                >
                  <rect
                    width={tileW}
                    height={tileH}
                    rx="8"
                    fill={palette.fill}
                    stroke={isSelected ? "#38BDF8" : isHover ? "#F8FAFC" : palette.stroke}
                    strokeWidth={isSelected ? 2.4 : isHover ? 1.8 : 1.1}
                  />
                  <text
                    x={tileW / 2}
                    y="23"
                    textAnchor="middle"
                    fill={isSelected ? "#7DD3FC" : "#F8FAFC"}
                    fontSize="13.5"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="700"
                  >
                    {s.uf}
                  </text>
                  <text
                    x={tileW / 2}
                    y="42"
                    textAnchor="middle"
                    fill={palette.text}
                    fontSize="11"
                    fontFamily="JetBrains Mono, monospace"
                    fontWeight="500"
                  >
                    {displayNum}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface px-4 py-2.5 text-xs font-mono">
        <span className="text-slate-300">
          {hovered
            ? `${hovered.uf} - ${hovered.name} (${hovered.region}) | Score ${(hovered.risk_score * 100).toFixed(2)}%${
                hovered.historical_error_rate !== null
                  ? ` | Hist Err ${(hovered.historical_error_rate * 100).toFixed(1)}%`
                  : ""
              }`
            : "Click any Brazilian state tile to assign customer_state and re-score live."}
        </span>
        <div className="flex items-center gap-3 text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-sm bg-emerald-400" /> Low
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-sm bg-amber-400" /> Elevated
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-sm bg-rose-400" /> Critical
          </span>
        </div>
      </div>
    </div>
  );
}
