# Scripts — LateDelivery Risk

- `run_dev.ps1`: Launches FastAPI backend (`:8000`) via `backend\.venv\Scripts\python.exe -m uvicorn` (bypassing PowerShell `Activate.ps1` ExecutionPolicy blocks) and Vite React frontend (`:5173`) concurrently.
