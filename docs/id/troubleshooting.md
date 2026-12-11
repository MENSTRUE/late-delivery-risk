# Troubleshooting & Diagnostik — LateDelivery Risk

Solusi terverifikasi untuk masalah nyata yang ditemui selama pengembangan lokal di Windows PowerShell.

## 1. `AttributeError: Can't get attribute '_RemainderColsList'` saat Memuat `champion.joblib`
- **Penyebab:** `models/champion.joblib` disimpan menggunakan `scikit-learn==1.6.1`, sedangkan environment lokal memasang `scikit-learn>=1.9`.
- **Solusi:** Pasang versi yang dipin pada `backend/requirements.txt`:
  ```powershell
  cd backend
  .\.venv\Scripts\python.exe -m pip install scikit-learn==1.6.1
  ```

## 2. `ImportError: DLL load failed while importing _ufuncs` pada Windows
- **Penyebab:** Wheel Windows `scipy` versi `1.15.x` gagal memuat DLL internalnya di lingkungan ini.
- **Solusi:** Gunakan `scipy==1.17.1` yang sudah teruji berjalan mulus bersama `scikit-learn==1.6.1`:
  ```powershell
  cd backend
  .\.venv\Scripts\python.exe -m pip install --force-reinstall --no-deps scipy==1.17.1
  ```

## 3. Frontend Terbuka di `http://localhost:5174` dan Menampilkan `API OFFLINE`
- **Penyebab:** Port `5173` masih dipakai server Vite lain sehingga Vite Day 54 berpindah ke port `5174`, sementara `CORS_ORIGINS` backend hanya mengizinkan `5173`.
- **Solusi:** Pastikan `CORS_ORIGINS` di `backend/app/core/config.py` mencakup `http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174`, lalu muat ulang halaman browser (`Ctrl + R`).

## 4. Port `8000` Masih Ditempati Proyek Lain (Misal Day 53 `lightgbm`)
- **Pemeriksaan:** Buka `http://localhost:8000/health`. Jika `champion_name` bukan `logistic_base`, server lama masih berjalan.
- **Solusi:** Hentikan proses Python/Uvicorn lama sebelum menyalakan Day 54:
  ```powershell
  Get-Process python, uvicorn -ErrorAction SilentlyContinue | Stop-Process -Force
  .\scripts\run_dev.ps1
  ```

## 5. `error TS2339: Property 'env' does not exist on type 'ImportMeta'` saat `npm run build`
- **Penyebab:** Deklarasi tipe Vite belum ada.
- **Solusi:** Pastikan `frontend/src/vite-env.d.ts` berisi `/// <reference types="vite/client" />`, lalu jalankan `npm run build`.
