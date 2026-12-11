# Backend — LateDelivery Risk Triage API

**Status:** Terimplementasi & Terverifikasi (`Phase 2` — **`8/8 pytest` lulus** pada Python `3.11.9` Windows dengan `scikit-learn==1.6.1`, `scipy==1.17.1`, `pandas==2.3.3` menggunakan `models/champion.joblib` asli).

## 1. Arsitektur Modular (`backend/app/`)

- `app/main.py`: Inisialisasi FastAPI, middleware CORS (`localhost:5173`, `localhost:5174`, `127.0.0.1:5173`, `127.0.0.1:5174`), dan `lifespan` startup loader.
- `app/core/config.py` & `logging.py`: Pengaturan path dinamis (`MODEL_DIR`, `REPORTS_DIR`, `ASSETS_DIR`), CORS, dan logger stdout terstruktur.
- `app/inference/model_loader.py`: `RiskModelRuntime` — memuat `models/champion.joblib`, menyelaraskan urutan kolom ke `models/feature_contract.json` (`11` fitur), serta memuat lookup error regional dari `reports/state_error_analysis.csv`.
- `app/inference/states.py`: Katalog lengkap 27 negara bagian UF Brasil (`VALID_UF_CODES`) beserta nama resmi, wilayah makro (*North, Northeast, Center-West, Southeast, South*), dan koordinat kartogram `(col, row)`.
- `app/schemas/risk.py`: Skema Pydantic v2 dengan `ConfigDict(extra="forbid")` yang menolak kolom pasca-checkout (`order_status`, `order_delivered_customer_date`, `review_score`, `payment_value`) dan kode UF ilegal dengan HTTP `422`.
- `app/services/risk_service.py`: Perhitungan skor tunggal, kurva sensitivitas 21 titik `promise_days` (`4..44` hari) + 27 negara bagian, ranking antrean kapasitas Top-K, dan pembacaan laporan audit dari `reports/`.
- `app/api/routes/`: `health.py`, `risk.py`, dan `analytics.py`.

## 2. Kontrak Endpoint API

| Method & Path | Input | Output Utama | Kode Status |
| :--- | :--- | :--- | :--- |
| `GET /health` | — | `status`, `model_loaded`, `champion_name` (`logistic_base`), `feature_count` (`11`), `fixed_threshold`, `reference_cohort_size` | `200` |
| `GET /api/v1/states` | — | `count` (`27`) dan daftar `states` (UF, nama, region, `col`, `row`) | `200` |
| `POST /api/v1/predict` | `CheckoutOrderRequest` (10 input checkout -> 11 fitur) | `risk_score`, `cohort_percentile`, `triage_tier`, `fixed_threshold_flag`, `freight_ratio`, `state_historical_error`, `inference_ms` | `200`, `422`, `503` |
| `POST /api/v1/predict/sensitivity` | `CheckoutOrderRequest` | `promise_curve[21]`, `state_radar[27]`, `highest_risk_state`, `lowest_risk_state` | `200`, `422`, `503` |
| `POST /api/v1/triage/batch` | `capacity_pct` (`1..50`), `items` (`1..200`) | `capacity_budget_count`, `fixed_threshold_flagged_count`, `alert_reduction_pct`, `cutoff_score`, `ranked_orders[]` | `200`, `422`, `503` |
| `GET /api/v1/triage/sample` | Query `capacity_pct`, `limit` | Antrean shift berperingkat (membaca `assets/examples/test_examples.csv`) | `200`, `503` |
| `GET /api/v1/analytics/overview` | — | `champion`, `test_metrics`, `capacity_metrics`, `state_error_analysis`, `validation_results`, `feature_contract`, `export_verification` | `200` |

## 3. Setup, Jalankan & Uji (Windows PowerShell)

```powershell
# Jalankan dari root repository: PS D:\porto\100 day\day 54>
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt

# Jalankan 8 automated tests terhadap models/champion.joblib asli
.\.venv\Scripts\python.exe -m pytest -v

# Jalankan server lokal (port 8000) tanpa Activate.ps1
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

## 4. Catatan Kompatibilitas Paket Windows

- Wajib mempertahankan **`scikit-learn==1.6.1`** dan **`scipy==1.17.1`** pada `backend/requirements.txt`:
  - `scikit-learn>=1.9` gagal memuat `champion.joblib` (`AttributeError: Can't get attribute '_RemainderColsList'`).
  - `scipy==1.15.x` memicu `ImportError: DLL load failed while importing _ufuncs` pada Windows.
