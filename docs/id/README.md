# Dokumentasi Teknis Bahasa Indonesia — LateDelivery Risk (Day 54/100)

Selamat datang di dokumentasi teknis lengkap **LateDelivery Risk**. Proyek ini memodelkan risiko keterlambatan pengiriman pesanan e-commerce tepat pada saat checkout (`order_purchase_timestamp`), menggunakan 9 tabel relasional Olist Brasil, validasi temporal bergulir, *outcome-maturity embargo*, serta antrean triase berbasis kapasitas harian yang disajikan melalui FastAPI dan konsol React + Tailwind + Recharts.

## Ringkasan Angka Terverifikasi

| Dimensi | Nilai Terverifikasi | Sumber Bukti |
| :--- | :--- | :--- |
| **Kohort Olist Eligible** | `96.470` pesanan terkirim (dari `99.441` pesanan mentah; `6,77%` terlambat) | `reports/relational_audit.json`, `reports/eligibility_audit.csv` |
| **Embargo Split Kronologis** | Train `53.033` (`5,02%`), Val `18.631` (`9,22%`), Eval `18.873` (`3,57%`); `5.933` dibuang | `reports/split_summary.json` |
| **Champion (Rolling 3-Fold)** | `logistic_base` (`Mean AP Lift = 1.7671`, `Mean AP = 0.0970`, `Mean ROC-AUC = 0.5974`) | `reports/validation_results.csv`, `reports/champion.json` |
| **Evaluasi Temporal (`n = 18.873`)** | `AP = 0.0754` (CI `[0.0632, 0.0877]`), `ROC-AUC = 0.7173` (CI `[0.6904, 0.7410]`) | `reports/test_metrics.json`, `reports/test_uncertainty.json` |
| **KPI Capacity Triage** | Top 1%: `16,93%` Prec (`4,75x` lift) · Top 5%: `9,22%` Prec (`2,58x` lift) · Top 10%: `6,67%` Prec (`1,87x` lift) | `reports/capacity_metrics.csv` |
| **Verifikasi Reload & API** | `EXPORT PASS` (`0.1041 ms/baris`) · Backend `8/8 pytest` lulus · Frontend `vite build` lulus | `reports/export_verification.json`, `backend/tests/test_api.py` |

## Daftar Dokumen (`docs/id/`)

1. [Dataset Provenance & Dataset Card](dataset_provenance.md)
2. [Metodologi & Feature Engineering](methodology.md)
3. [Desain Eksperimen & Model Ladder](experiments.md)
4. [Model Card](model_card.md)
5. [Evaluasi & Capacity Triage](evaluation.md)
6. [Arsitektur Sistem & Kontrak API](architecture.md)
7. [Reproducibility, Backup & Disaster Recovery](reproducibility.md)
8. [Panduan Deployment & Readiness](deployment.md)
9. [Keterbatasan & Batas Klaim](limitations.md)
10. [Troubleshooting & Diagnostik](troubleshooting.md)

Padanan Bahasa Inggris: [Complete English Documentation](../en/README.md).
