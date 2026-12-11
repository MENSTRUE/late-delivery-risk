# Scripts — LateDelivery Risk

Folder ini berisi skrip utilitas operasional untuk menjalankan aplikasi full-stack secara lokal di Windows PowerShell.

## 1. Inventaris Skrip

| Berkas | Fungsi | Input / Dependensi |
| :--- | :--- | :--- |
| `run_dev.ps1` | Meluncurkan FastAPI backend (`:8000`) melalui `backend\.venv\Scripts\python.exe -m uvicorn` dan Vite React frontend (`:5173` / `:5174`) secara paralel di dua jendela PowerShell terpisah | `backend\.venv` (`scikit-learn==1.6.1`, `scipy==1.17.1`) dan `frontend\node_modules` |

## 2. Cara Penggunaan (Windows PowerShell)

```powershell
# Jalankan dari root repository: PS D:\porto\100 day\day 54>
.\scripts\run_dev.ps1
```

## 3. Catatan Keamanan & Operasional

- Skrip memanggil `.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000` secara langsung tanpa `Activate.ps1` agar tidak terblokir *PowerShell Execution Policy* di Windows.
- Sebelum menjalankan `run_dev.ps1`, pastikan tidak ada proses proyek lain yang masih memakai port `8000` atau `5173`.
