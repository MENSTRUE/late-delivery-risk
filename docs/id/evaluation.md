# Evaluasi & Capacity Triage — LateDelivery Risk

## 1. Pengungkapan Protokol Evaluasi (*Non-Blind Reused Period*)

Periode evaluasi temporal (`2018-05-30` s.d. `2018-08-29`, `n = 18.873`, `673–674` keterlambatan, prevalensi `3,57%`) telah diamati pada iterasi baseline sebelumnya (`reports/evaluation_protocol.json`). Sesuai prinsip integritas ilmiah, seluruh metrik berikut dilaporkan sebagai **reused exploratory temporal evaluation**, bukan *blind holdout* baru.

## 2. Metrik Peringkat & Ambang Tetap (`0.049348`)

| Metrik | Nilai | 95% Day-Cluster Bootstrap CI |
| :--- | :---: | :---: |
| **Average Precision (AP)** | **0.0754** | `[0.0632, 0.0877]` |
| **ROC-AUC** | **0.7173** | `[0.6904, 0.7410]` |
| **Brier Score / Log Loss** | `0.0343` / `0.1491` | — |
| **Fixed-Threshold Precision / Recall / F1** | `6,50%` / `78,45%` / `0.1200` | — |
| **Balanced Accuracy / Confusion Matrix** | `0.6836` (`TN=10.604, FP=7.596, FN=145, TP=528`) | — |

| Kurva Precision-Recall | Kurva ROC | Confusion Matrix | Kurva Kalibrasi |
| :---: | :---: | :---: | :---: |
| ![PR Curve](../../assets/plots/test_pr.png) | ![ROC Curve](../../assets/plots/test_roc.png) | ![Confusion Matrix](../../assets/plots/test_confusion_matrix.png) | ![Calibration](../../assets/plots/test_calibration.png) |

## 3. Evaluasi Operasional Utama: Capacity-Based Top-K Triage

Karena prevalensi turun dari `9,22%` (validasi) menjadi `3,57%` (evaluasi), ambang tetap `0.0493` menandai `43,05%` pesanan (`8.124` order) dengan presisi hanya `6,50%`. Sebaliknya, mengurutkan pesanan berdasarkan skor risiko dan mengambil kuota kapasitas harian menghasilkan kinerja yang jauh lebih tajam:

| Anggaran Kapasitas Harian | Pesanan Ditinjau | Precision@K | Recall@K | Lift vs Base Rate (`3,57%`) |
| :--- | ---: | :---: | :---: | :---: |
| **Top 1%** | 189 | **16,93%** | 4,75% | **4,75x** |
| **Top 5%** | 944 | **9,22%** | 12,93% | **2,58x** |
| **Top 10%** | 1.888 | **6,67%** | 18,72% | **1,87x** |
| **Top 20%** | 3.775 | **6,28%** | 35,22% | **1,76x** |

## 4. Analisis Error Regional (`reports/state_error_analysis.csv`)

Pada ambang tetap global `0.0493`, negara bagian dengan jarak pengiriman jauh dari pusat distribusi tenggara mengalami lonjakan *false positive* (`BA: 86,1%` error, `SC: 80,0%`, `ES: 79,0%`, `RJ: 76,5%`), sedangkan negara bagian inti memiliki galat jauh lebih rendah (`MG: 4,6%`, `PR: 18,6%`, `SP: 29,0%`).
