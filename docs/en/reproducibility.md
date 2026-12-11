# Reproducibility, Backup & Disaster Recovery — LateDelivery Risk

## 1. Environment & Mandatory Version Pins

| Parameter | Verified Value |
| :--- | :--- |
| **Global Seed** | `SEED = 42` |
| **Training Environment (`reports/environment.json`)** | Kaggle Linux CPU, Python `3.13.16`, `scikit-learn==1.6.1`, `pandas==2.3.3`, `numpy==2.1.3`, `catboost==1.2.10`, `lightgbm==4.6.0`, `xgboost==3.4.1`, `joblib==1.6.0` |
| **Verified Windows Serving (`backend/requirements.txt`)** | Windows 11, Python `3.11.9`, **`scikit-learn==1.6.1`**, **`scipy==1.17.1`**, `pandas==2.3.3`, `fastapi>=0.115.0`, `pytest==9.2.0` (`8/8 passed`) |

## 2. Full Experiment Reproduction from Scratch

1. Attach Kaggle dataset [loliwibu/day-54-dataset](https://www.kaggle.com/datasets/loliwibu/day-54-dataset) in a fresh Kaggle CPU session.
2. Upload `notebooks/day54_late_delivery_risk.ipynb` and click **Save Version -> Save & Run All**.
3. Confirm outputs match the manifest:
   - `96,470` eligible orders -> `53,033` train / `18,631` val / `18,873` eval (`5,933` embargoed).
   - Champion `logistic_base` (`Mean AP Lift = 1.7671`), `EXPORT PASS`, and `ZIP CRC PASS`.

## 3. Local SHA-256 Checksum & Integrity Audit (Windows PowerShell)

```powershell
# Run from repository root: PS D:\porto\100 day\day 54>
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
Write-Host "SHA-256 audit complete. Core artifact anomalies: $anomalies" -ForegroundColor Cyan
```

## 4. Backup & Disaster Recovery Playbook

- **Scenario 1 — New Machine Setup / Zero-Retraining Recovery:**
  ```powershell
  git clone https://github.com/MENSTRUE/late-delivery-risk.git
  cd late-delivery-risk
  cd backend; python -m venv .venv; .\.venv\Scripts\python.exe -m pip install -r requirements.txt; .\.venv\Scripts\python.exe -m pytest -v; cd ..
  cd frontend; npm install; npm run build; cd ..
  ```
- **Scenario 2 — Corrupted `models/champion.joblib`:**
  Restore from the archived `Day54_LateDeliveryRisk_V2_Research_Artifacts.zip`, or re-run `notebooks/day54_late_delivery_risk.ipynb` on Kaggle CPU (~2 minutes) to regenerate `models/champion.joblib`, `reports/`, and `assets/plots/`.
- **Scenario 3 — Kaggle Snapshot `loliwibu/day-54-dataset` Unavailable:**
  Re-download the 9 CSV tables from the official Olist dataset (`https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce`) and verify SHA-256 digests against `reports/source_registry.json`.
