# Reproducibility, Backup & Disaster Recovery — LateDelivery Risk

## 1. Environment & Pin Versi Wajib

| Parameter | Nilai Terverifikasi |
| :--- | :--- |
| **Global Seed** | `SEED = 42` |
| **Training Environment (`reports/environment.json`)** | Kaggle Linux CPU, Python `3.13.16`, `scikit-learn==1.6.1`, `pandas==2.3.3`, `numpy==2.1.3`, `catboost==1.2.10`, `lightgbm==4.6.0`, `xgboost==3.4.1`, `joblib==1.6.0` |
| **Verified Windows Serving (`backend/requirements.txt`)** | Windows 11, Python `3.11.9`, **`scikit-learn==1.6.1`**, **`scipy==1.17.1`**, `pandas==2.3.3`, `fastapi>=0.115.0`, `pytest==9.2.0` (`8/8 passed`) |

## 2. Langkah Reproduksi Eksperimen dari Nol

1. Pasang dataset Kaggle [loliwibu/day-54-dataset](https://www.kaggle.com/datasets/loliwibu/day-54-dataset) pada sesi CPU Kaggle baru.
2. Unggah `notebooks/day54_late_delivery_risk.ipynb` dan jalankan **Save Version -> Save & Run All**.
3. Pastikan hasil cocok dengan manifest:
   - `96.470` pesanan eligible -> `53.033` train / `18.631` val / `18.873` eval (`5.933` embargo).
   - Champion `logistic_base` (`Mean AP Lift = 1.7671`), `EXPORT PASS`, dan `ZIP CRC PASS`.

## 3. Verifikasi Integritas & Checksum SHA-256 Lokal (PowerShell)

```powershell
# Jalankan dari root repository: PS D:\porto\100 day\day 54>
$manifest = Get-Content "reports\artifact_manifest.json" -Raw | ConvertFrom-Json
$anomalies = 0
foreach ($entry in $manifest) {
    if ($entry.path -like "docs/*" -or $entry.path -eq "README.md") { continue }
    $localPath = $entry.path.Replace("/", "\")
    if (-not (Test-Path $localPath)) {
        Write-Host "[MISSING] $localPath" -ForegroundColor Red; $anomalies++; continue
    }
    $actual = (Get-FileHash $localPath -Algorithm SHA256).Hash.ToLower()
    if ($actual -ne $entry.sha256.ToLower()) {
        Write-Host "[MISMATCH] $localPath" -ForegroundColor Yellow; $anomalies++
    }
}
Write-Host "Audit SHA-256 selesai. Anomali artefak inti: $anomalies" -ForegroundColor Cyan
```

## 4. Backup & Disaster Recovery Playbook

- **Skenario 1 — Setup Mesin Baru / Pemulihan Tanpa Training Ulang:**
  ```powershell
  git clone https://github.com/MENSTRUE/late-delivery-risk.git
  cd late-delivery-risk
  cd backend; python -m venv .venv; .\.venv\Scripts\python.exe -m pip install -r requirements.txt; .\.venv\Scripts\python.exe -m pytest -v; cd ..
  cd frontend; npm install; npm run build; cd ..
  ```
- **Skenario 2 — Berkas `models/champion.joblib` Korup:**
  Pulihkan dari arsip backup `Day54_LateDeliveryRisk_V2_Research_Artifacts.zip`, atau jalankan ulang `notebooks/day54_late_delivery_risk.ipynb` di Kaggle (~2 menit pada CPU) untuk menghasilkan ulang `models/champion.joblib`, `reports/`, dan `assets/plots/`.
- **Skenario 3 — Snapshot Kaggle `loliwibu/day-54-dataset` Tidak Tersedia:**
  Unduh ulang 9 tabel CSV dari sumber resmi Olist (`https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce`) dan verifikasi SHA-256 terhadap `reports/source_registry.json`.
