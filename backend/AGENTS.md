# backend/AGENTS.md - LateDelivery Risk Inference API

- **Status:** Planned (Phase 2 - not yet implemented).
- **Inference Source of Truth:** Must load `models/champion.joblib` and validate inputs against `models/feature_contract.json`.
- **Validation Rules:** Reject post-checkout leakage fields with HTTP 422 (`extra="forbid"`), enforce non-negative price/freight/item counts, valid Brazilian UF state codes, and valid `promise_days`.
- **Testing Gate:** Every route added under `backend/app/api/routes/` requires automated pytest tests in `backend/tests/` verifying single scoring, batch capacity ranking, leakage rejection, and parity with `champion.joblib`.
