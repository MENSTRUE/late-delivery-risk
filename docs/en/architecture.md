# System Architecture & API Contract — LateDelivery Risk

## 1. Full-Stack Inference & Triage Sequence Diagram

```mermaid
sequenceDiagram
    participant O as Ops / Browser (:5174)
    participant FE as React + Recharts Console
    participant API as FastAPI Backend (:8000)
    participant RT as RiskModelRuntime (model_loader.py)
    participant ML as champion.joblib (logistic_base)
    participant REP as reports/*.json,csv

    O->>FE: Click UF State Tile / Scrub Promise Days / Select Preset
    FE->>API: POST /api/v1/predict + POST /api/v1/predict/sensitivity
    API->>API: Pydantic Validation (extra=forbid, 27 UF codes, bounds check)
    API->>RT: score_dataframe(11 ordered features)
    RT->>ML: Pipeline.predict_proba(df)[:, 1]
    ML-->>RT: risk_score + 21-window & 27-state sensitivity
    RT-->>API: Score, Capacity Tier, & Historical State Error Lookup
    API-->>FE: JSON Response (CORS :5173 / :5174)
    FE-->>O: Update 27-UF Cartogram, Risk Card & Recharts Curve

    O->>FE: Adjust Top-K Capacity Slider (Capacity Triage Queue Tab)
    FE->>API: POST /api/v1/triage/batch (capacity_pct, items[])
    API-->>FE: Ranked Orders, Alert Reduction vs Fixed Threshold, CSV Export

    O->>FE: Open Drift & Audit Bench Tab
    FE->>API: GET /api/v1/analytics/overview
    API->>REP: Read validation_results.csv, capacity_metrics.csv, test_metrics.json
    API-->>FE: JSON Verified Audit Payload
```

## 2. Backend Module Map (`backend/app/`)

| Layer | Files | Responsibility |
| :--- | :--- | :--- |
| **Entrypoint** | `main.py` | FastAPI app, CORS (`localhost:5173/5174`), `lifespan` preload of `champion.joblib`. |
| **Configuration** | `core/config.py`, `core/logging.py` | Dynamic paths to `models/`, `reports/`, `assets/`, plus `.env` support. |
| **Inference Layer** | `inference/model_loader.py`, `inference/states.py` | `RiskModelRuntime` (11-feature alignment + `state_error_analysis.csv`) and 27 Brazilian UF states. |
| **Schemas** | `schemas/risk.py` | Strict Pydantic v2 contracts (`extra="forbid"`, UF code validation, `freight_ratio` calculation). |
| **Service Layer** | `services/risk_service.py` | `predict_single`, `predict_sensitivity`, `triage_batch`, `load_sample_shift_orders`, `load_analytics_overview`. |
| **Routes** | `api/routes/{health,risk,analytics}.py` | REST endpoints with explicit HTTP status handling (`200`, `422`, `503`). |

## 3. Frontend Module Map (`frontend/src/`)

| Layer | Files | Responsibility |
| :--- | :--- | :--- |
| **Page** | `pages/RiskTriageConsole.tsx` | 3-tab navigation, `MODEL: LOGISTIC_BASE` telemetry header, 4 scenario presets, checkout input controls. |
| **Visual Components** | `components/{BrazilRiskCartogram,PromiseSensitivityChart,CapacityTriageView,AuditBenchView}.tsx` | Clickable 27-UF SVG cartogram, Recharts sensitivity curve, Top-K queue + CSV export, and audit dashboard. |
| **State & Client** | `hooks/useRiskConsole.ts`, `services/api.ts`, `types/risk.ts` | Parallel bootstrap, `130 ms` debounced scoring, strictly typed `fetch` client. |
