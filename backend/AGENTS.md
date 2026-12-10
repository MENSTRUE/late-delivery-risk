# backend/AGENTS.md — LateDelivery Risk Inference API

- **Status:** Implemented (Phase 2).
- **Source of Truth:** `app/inference/model_loader.py` loads `models/champion.joblib` and aligns column order directly against `models/feature_contract.json` and `feature_names_in_`.
- **Leakage Gate:** All request schemas enforce `ConfigDict(extra="forbid")` to reject post-checkout columns (`order_status`, `order_delivered_customer_date`, `review_score`, `payment_value`) with HTTP `422`.
- **Testing Gate:** Run `.\.venv\Scripts\python.exe -m pytest -v` inside `backend/` after every route, schema, or service change.
