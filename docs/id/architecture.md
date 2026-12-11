# Arsitektur Sistem & Kontrak API — LateDelivery Risk

## 1. Diagram Alur Inferensi & Triage Full-Stack

```mermaid
sequenceDiagram
    participant O as Ops / Browser (:5174)
    participant FE as React + Recharts Console
    participant API as FastAPI Backend (:8000)
    participant RT as RiskModelRuntime (model_loader.py)
    participant ML as champion.joblib (logistic_base)
    participant REP as reports/*.json,csv

    O->>FE: Klik Negara Bagian UF / Ubah Promise Days / Preset Order
    FE->>API: POST /api/v1/predict + POST /api/v1/predict/sensitivity
    API->>API: Validasi Pydantic (extra=forbid, 27 UF codes, bounds check)
    API->>RT: score_dataframe(11 ordered features)
    RT->>ML: Pipeline.predict_proba(df)[:, 1]
    ML-->>RT: risk_score + 21-window & 27-state sensitivity
    RT-->>API: Skor, Tier Kapasitas, & Lookup Error Historis Negara Bagian
    API-->>FE: JSON Response (CORS :5173 / :5174)
    FE-->>O: Update Kartogram 27-UF, Skor Risiko, & Kurva Recharts

    O->>FE: Geser Slider Kapasitas Top-K (Tab Capacity Triage Queue)
    FE->>API: POST /api/v1/triage/batch (capacity_pct, items[])
    API-->>FE: Ranked Orders, Alert Volume Cut vs Fixed Threshold, CSV Export

    O->>FE: Buka Tab Drift & Audit Bench
    FE->>API: GET /api/v1/analytics/overview
    API->>REP: Baca validation_results.csv, capacity_metrics.csv, test_metrics.json
    API-->>FE: JSON Laporan Audit Nyata
```

## 2. Pemetaan Komponen Backend (`backend/app/`)

| Lapisan | Berkas | Tanggung Jawab |
| :--- | :--- | :--- |
| **Entrypoint** | `main.py` | FastAPI app, CORS (`localhost:5173/5174`), `lifespan` preload `champion.joblib`. |
| **Configuration** | `core/config.py`, `core/logging.py` | Path dinamis ke `models/`, `reports/`, `assets/`, serta konfigurasi `.env`. |
| **Inference Layer** | `inference/model_loader.py`, `inference/states.py` | `RiskModelRuntime` (penyelarasan 11 kolom fitur + `state_error_analysis.csv`) dan katalog 27 UF Brasil. |
| **Schemas** | `schemas/risk.py` | Validasi Pydantic v2 ketat (`extra="forbid"`, validasi kode UF, perhitungan `freight_ratio`). |
| **Service Layer** | `services/risk_service.py` | `predict_single`, `predict_sensitivity`, `triage_batch`, `load_sample_shift_orders`, `load_analytics_overview`. |
| **Routes** | `api/routes/{health,risk,analytics}.py` | Endpoint REST dengan penanganan error eksplisit (`200`, `422`, `503`). |

## 3. Pemetaan Komponen Frontend (`frontend/src/`)

| Lapisan | Berkas | Tanggung Jawab |
| :--- | :--- | :--- |
| **Page** | `pages/RiskTriageConsole.tsx` | Navigasi 3 tab, header telemetry `MODEL: LOGISTIC_BASE`, 4 preset skenario, kontrol input checkout. |
| **Visual Components** | `components/{BrazilRiskCartogram,PromiseSensitivityChart,CapacityTriageView,AuditBenchView}.tsx` | Kartogram SVG 27-UF klik-langsung, kurva sensitivitas Recharts, antrean Top-K + CSV export, dan dashboard audit. |
| **State & Client** | `hooks/useRiskConsole.ts`, `services/api.ts`, `types/risk.ts` | Bootstrap paralel, debounced scoring (`130 ms`), dan klien `fetch` bertipe penuh. |
