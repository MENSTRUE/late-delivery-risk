# Deployment Guidance & Readiness — LateDelivery Risk

## 1. Current Readiness Status

**Status: Local Full-Stack Research Prototype (NOT Production-Ready).**
The FastAPI backend passes `8/8 pytest` and the frontend builds cleanly (`3.65s`), but API authentication, rate limiting, Docker containerization, and automated drift alerting are not yet implemented.

## 2. Environment Variables (`.env`)

Copy `.env.example` to `.env` at the repository root to customize runtime settings:

| Variable | Default | Description |
| :--- | :--- | :--- |
| `APP_ENV` | `development` | Runtime mode (`development` / `production`). |
| `MODEL_DIR` | `./models` | Directory containing `champion.joblib` and `feature_contract.json`. |
| `REPORTS_DIR` | `./reports` | Directory containing JSON/CSV reports for analytics endpoints. |
| `API_HOST` | `0.0.0.0` | Uvicorn bind host. |
| `API_PORT` | `8000` | FastAPI listen port. |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174` | Allowed frontend origins. |
| `VITE_API_BASE_URL` | `http://localhost:8000` | Backend URL injected by Vite during build/dev. |

## 3. Running in Local / Staging Mode

```powershell
# Backend (remove --reload for staging/production)
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2

# Frontend static bundle
cd frontend
npm run build
# Static assets emitted to frontend/dist/
```

## 4. Production Readiness Checklist

- [x] Single-load model initialization during FastAPI `lifespan` startup (`0.104 ms/row`).
- [x] Strict Pydantic validation & post-checkout leakage rejection (`extra="forbid"`, verified by `pytest`).
- [x] Automated `8/8 pytest`, `vite build`, and 3 verified live application screenshots.
- [ ] Multi-stage `Dockerfile` + `docker-compose.yml` pinning `scikit-learn==1.6.1` and `scipy==1.17.1`.
- [ ] API authentication, HTTPS reverse proxy, and weekly regional base-rate & `Precision@K` drift monitoring.
