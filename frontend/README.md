# Frontend — LateDelivery Risk Triage Console

**Status:** Implemented (Phase 3) — interactive React 18 + TypeScript + Tailwind CSS + Recharts operations console connected live to the FastAPI backend.

## Interactive Modules
- **27-State Brazil Risk Cartogram (`src/components/BrazilRiskCartogram.tsx`):** Clickable geographic tile map toggling between live model risk scores across all 27 UF states and historical fixed-threshold error rates.
- **Promise-Window Counterfactual Curve (`src/components/PromiseSensitivityChart.tsx`):** Interactive Recharts area plot sweeping promised delivery days (`4..44d`) via live batch inference; click any point to adjust `promise_days`.
- **Capacity-Budgeted Triage Queue (`src/components/CapacityTriageView.tsx`):** Interactive Top-K capacity slider (`1%`–`30%`) comparing alert volume against the drift-prone fixed validation threshold, paired with live score-distribution chart and CSV export.
- **Drift & Audit Bench (`src/components/AuditBenchView.tsx`):** Displays real rolling 3-fold model ladder, capacity lift chart, state error table, and anti-leakage contract directly from `reports/`.

## Setup & Build (Windows PowerShell)
```powershell
cd frontend
npm install
npm run build
npm run dev
```
