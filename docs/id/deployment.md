# Panduan Deployment & Kesiapan Produksi — LateDelivery Risk

## 1. Status Kesiapan Saat Ini

**Status: Local Full-Stack Research Prototype (BELUM Production-Ready).**
Backend FastAPI lolos `8/8 pytest` dan frontend terbuild bersih (`3.65s`), tetapi belum dilengkapi autentikasi API, rate limiting, kontainerisasi Docker, maupun *drift alerting* otomatis.

## 2. Konfigurasi Environment Variables (`.env`)

Salin `.env.example` menjadi `.env` di root repository bila ingin menyesuaikan konfigurasi:

| Variabel | Default | Keterangan |
| :--- | :--- | :--- |
| `APP_ENV` | `development` | Mode lingkungan (`development` / `production`). |
| `MODEL_DIR` | `./models` | Direktori `champion.joblib` dan `feature_contract.json`. |
| `REPORTS_DIR` | `./reports` | Direktori berkas JSON/CSV untuk endpoint analitik. |
| `API_HOST` | `0.0.0.0` | Host binding Uvicorn. |
| `API_PORT` | `8000` | Port server FastAPI. |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174` | Daftar origin frontend yang diizinkan. |
| `VITE_API_BASE_URL` | `http://localhost:8000` | URL backend yang digunakan frontend saat build/dev. |

## 3. Menjalankan di Mode Lokal / Staging

```powershell
# Backend (hapus --reload untuk staging/produksi)
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2

# Frontend static bundle
cd frontend
npm run build
# Output statis siap saji berada di frontend/dist/
```

## 4. Production Readiness Checklist

- [x] Model dimuat sekali saat FastAPI `lifespan` startup (`0.104 ms/baris` inferensi).
- [x] Kontrak Pydantic menolak *post-checkout leakage* (`extra="forbid"`, teruji di `pytest`).
- [x] Uji otomatis `8/8 pytest`, build frontend `vite build`, dan 3 screenshot aplikasi live terverifikasi.
- [ ] Kontainerisasi `Dockerfile` + `docker-compose.yml` dengan pin `scikit-learn==1.6.1` dan `scipy==1.17.1`.
- [ ] Autentikasi API, HTTPS reverse proxy, serta pemantauan *base-rate drift* dan *Precision@K* mingguan per negara bagian.
