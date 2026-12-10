# Backend — LateDelivery Risk Triage API

**Status:** Implemented (Phase 2) — modular FastAPI inference and capacity-triage service loading `models/champion.joblib` and `models/feature_contract.json`.

## Endpoints
- `GET /health`: Model load state, champion name, feature count, validation threshold, and reference cohort score count.
- `GET /api/v1/states`: Returns all 27 Brazilian UF states with region and tile cartogram coordinates.
- `POST /api/v1/predict`: Scores a single checkout order (`ConfigDict(extra="forbid")` rejects post-checkout leakage columns with HTTP `422`), returning uncalibrated risk score, cohort percentile, and capacity tier.
- `POST /api/v1/predict/sensitivity`: Vectorized batch sweep across 21 `promise_days` values (`4..44`) and all 27 Brazilian states.
- `POST /api/v1/triage/batch`: Ranks up to 200 orders by descending risk score and selects Top-K orders based on `capacity_pct`, comparing alert volume against the fixed validation threshold.
- `GET /api/v1/triage/sample`: Loads a multi-state shift sample (preferring `assets/examples/test_examples.csv` when columns match) and runs live Top-K capacity triage.
- `GET /api/v1/analytics/overview`: Serves real evaluation reports directly from `reports/`.

## Setup & Test (Windows PowerShell)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest -v
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```
