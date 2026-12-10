# Backend - LateDelivery Risk

**Current Status:** Planned (Phase 2 - not yet implemented).

## Planned Architecture
- `app/main.py`: FastAPI application entrypoint and startup loader for `models/champion.joblib`.
- `app/api/routes/`: Healthcheck (`/health`), single order risk scoring (`/api/v1/predict`), batch capacity-queue ranking (`/api/v1/triage/batch`), and audit report endpoints (`/api/v1/analytics/overview`).
- `app/core/`: Environment configuration, CORS policy, and structured logging.
- `app/inference/`: Runtime wrapper enforcing `models/feature_contract.json` column order and types.
- `app/schemas/`: Pydantic schemas enforcing checkout-only inputs (`extra="forbid"`).
- `app/services/`: Risk scoring, capacity-percentile flagging, and state-level error lookups.
- `tests/`: Automated pytest API and parity tests.
