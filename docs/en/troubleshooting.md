# Troubleshooting & Diagnostics — LateDelivery Risk

Verified solutions for real issues encountered during local Windows PowerShell setup and testing.

## 1. `AttributeError: Can't get attribute '_RemainderColsList'` When Loading `champion.joblib`
- **Cause:** `models/champion.joblib` was serialized with `scikit-learn==1.6.1`, whereas `scikit-learn>=1.9` removed `_RemainderColsList`.
- **Fix:** Install the pinned version from `backend/requirements.txt`:
  ```powershell
  cd backend
  .\.venv\Scripts\python.exe -m pip install scikit-learn==1.6.1
  ```

## 2. `ImportError: DLL load failed while importing _ufuncs` on Windows
- **Cause:** Windows wheels for `scipy==1.15.x` fail to load internal DLLs in this environment.
- **Fix:** Install `scipy==1.17.1`, verified working alongside `scikit-learn==1.6.1`:
  ```powershell
  cd backend
  .\.venv\Scripts\python.exe -m pip install --force-reinstall --no-deps scipy==1.17.1
  ```

## 3. Frontend Opens on `http://localhost:5174` and Shows `API OFFLINE`
- **Cause:** Port `5173` was occupied by another Vite instance so Vite bound to `5174`, while backend `CORS_ORIGINS` only allowed `5173`.
- **Fix:** Ensure `CORS_ORIGINS` in `backend/app/core/config.py` includes `http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174`, then refresh the browser (`Ctrl + R`).

## 4. Port `8000` Still Occupied by a Previous Project (e.g. Day 53 `lightgbm`)
- **Check:** Open `http://localhost:8000/health`. If `champion_name` is not `logistic_base`, an older server is still bound to port `8000`.
- **Fix:** Stop existing Python/Uvicorn processes before launching Day 54:
  ```powershell
  Get-Process python, uvicorn -ErrorAction SilentlyContinue | Stop-Process -Force
  .\scripts\run_dev.ps1
  ```

## 5. `error TS2339: Property 'env' does not exist on type 'ImportMeta'` During `npm run build`
- **Cause:** Missing Vite ambient client types.
- **Fix:** Ensure `frontend/src/vite-env.d.ts` contains `/// <reference types="vite/client" />` and re-run `npm run build`.
