# AGENTS.md - LateDelivery Risk (Day 54 / 100 Days of Projects)

## 1. Source of Truth
- Primary experimental evidence lives in `reports/` (`validation_results.csv`, `rolling_validation.csv`, `champion.json`, `test_metrics.json`, `capacity_metrics.csv`, `test_uncertainty.json`, `state_error_analysis.csv`, `export_verification.json`, `artifact_manifest.json`) and `notebooks/`.
- Serving feature contract lives in `models/feature_contract.json` and `models/champion.joblib`.
- Never fabricate metrics, plots, or claim that the reused temporal evaluation period is a new blind test.

## 2. Fixed Repository Structure
- Do NOT rename, remove, or replace root folders (`notebooks/`, `models/`, `reports/`, `assets/`, `backend/`, `frontend/`, `docs/`, `scripts/`).
- Do NOT create a `datasets/` folder or an extra root `src/` folder.
- Never add `models/` or trained checkpoints (`.joblib`, `.cbm`, `.pt`, `.onnx`) to `.gitignore`. Use Git LFS if any single artifact exceeds 100 MB.
- Do not create empty placeholder code files; use `.gitkeep` for empty tracked directories.

## 3. Workflow Phases
- **Phase 0 (Completed):** Fixed-standard repository initialization and artifact audit.
- **Phase 1 (Verified):** 9-table Olist relational audit, point-in-time historical feature replay, outcome-maturity embargo split, 10-model rolling development validation, champion export (`logistic_base`), capacity triage audit, and reload parity (`EXPORT PASS`).
- **Phase 2 (Planned):** FastAPI backend inference and capacity-triage API in `backend/` loading `models/champion.joblib` with automated pytest coverage.
- **Phase 3 (Planned):** Interactive frontend triage console in `frontend/` connected to the real backend API.
- **Phase 4 (Planned):** End-to-end integration validation, real application screenshots in `assets/screenshots/`, and deployment readiness audit.

## 4. Code & Integrity Standards
- Enforce the exact checkout feature contract (`item_count`, `price_total`, `freight_total`, `seller_count`, `product_count`, `promise_days`, `purchase_hour`, `purchase_weekday`, `purchase_month`, `freight_ratio`, `customer_state`).
- Strictly reject post-checkout leakage fields (`order_status`, delivery/approval/carrier timestamps, `shipping_limit_date`, reviews, payments, raw IDs).
- Communicate clearly that risk scores are uncalibrated ranking scores and that operational triage should use capacity top-k queues rather than fixed thresholds under prevalence drift.
- Load `.joblib` artifacts only from trusted, SHA-256 verified paths.
