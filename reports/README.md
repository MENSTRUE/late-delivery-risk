# Reports — LateDelivery Risk

Folder ini berisi seluruh artefak audit, metrik seleksi validasi, hasil evaluasi temporal, analisis galat regional, serta manifest integritas SHA-256 yang diekspor langsung dari `notebooks/day54_late_delivery_risk.ipynb`.

## 1. Inventaris Laporan & Fungsinya

| Berkas | Format | Isi & Peran Audit |
| :--- | :--- | :--- |
| `environment.json` | JSON | Versi Python (`3.13.16`), paket ML, dan konfigurasi `SEED=42`. |
| `source_registry.json` | JSON | Inventaris ukuran byte, jumlah baris, dan **SHA-256** untuk seluruh 9 file CSV Olist. |
| `relational_audit.json` | JSON | Verifikasi keunikan kunci primer (`order_id`, `customer_id`, `(order_id, order_item_id)`) dan relasi tabel. |
| `eligibility_audit.csv` | CSV | Rincian penyaringan `99.441` pesanan mentah menjadi `96.470` pesanan `delivered` eligible. |
| `enrichment_audit.json`, `history_contract.json` | JSON | Statistik cakupan pengayaan statis dan spesifikasi agregat kausal `merge_asof`. |
| `frozen_split.csv`, `split_summary.json` | CSV / JSON | Manifest beku split kronologis (`53.033` train / `18.631` val / `18.873` eval) pasca-embargo `5.933` pesanan. |
| `evaluation_protocol.json` | JSON | Pengungkapan eksplisit bahwa periode evaluasi temporal telah diamati pada iterasi baseline sebelumnya (*reused exploratory*). |
| `rolling_validation.csv`, `validation_results.{csv,json}` | CSV / JSON | Hasil evaluasi 10 model across 3 lipatan *expanding-window* (`logistic_base` #1 dengan `mean_ap_lift = 1.7671`). |
| `validation_thresholds.csv`, `champion.json` | CSV / JSON | Sapuan ambang F1 pada validasi (`threshold = 0.049348`) dan penguncian model champion. |
| `test_metrics.json`, `test_per_class.json` | JSON | Metrik evaluasi temporal (`AP = 0.0754`, `ROC-AUC = 0.7173`, `F1 = 0.1200`, confusion matrix `TN=10.604, FP=7.596, FN=145, TP=528`). |
| `capacity_metrics.csv` | CSV | KPI operasional utama Top-1% (`4,75x` lift), Top-5% (`2,58x` lift), Top-10% (`1,87x` lift), dan Top-20% (`1,76x` lift). |
| `state_error_analysis.csv` | CSV | Galat dan prevalensi per negara bagian UF Brasil (`MG 4,6%` vs `BA 86,1%`). |
| `test_uncertainty.json` | JSON | 95% confidence interval berbasis *day-cluster bootstrap* (`300` replika): AP `[0.0632, 0.0877]`, ROC-AUC `[0.6904, 0.7410]`. |
| `validation_importance.csv` | CSV | *Permutation importance* fitur yang dihitung secara ketat hanya pada validasi. |
| `test_predictions.csv`, `v1_v2_comparison.json` | CSV / JSON | Hasil evaluasi per baris dan ringkasan perbandingan antar iterasi eksperimen. |
| `export_verification.json`, `artifact_manifest.json` | JSON | Bukti reload parity `EXPORT PASS` (`64` baris, `0.1041 ms/baris`) dan manifest checksum **SHA-256** lengkap. |
