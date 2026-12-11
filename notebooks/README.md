# Notebooks — LateDelivery Risk

Folder ini menyimpan notebook eksperimen riset Kaggle asli yang menghasilkan seluruh artefak pada `models/`, `reports/`, dan `assets/plots/`.

## 1. Inventaris Notebook

| Berkas | Struktur | Peran | Status Eksekusi |
| :--- | :--- | :--- | :--- |
| `day54_late_delivery_risk.ipynb` | 11 bagian riset lengkap | Audit relasional 9 tabel Olist, fitur kausal *point-in-time*, *outcome-maturity embargo*, rolling 3-fold validation 10 model, evaluasi temporal & *capacity triage*, reload check, dan ekspor ZIP | Terverifikasi penuh di Kaggle (CPU-only, `SEED = 42`) |

## 2. Urutan Alur Kerja Notebook (11 Bagian)

1. **Provenance & Relational Audit:** Pemindaian 9 berkas CSV Olist, penghitungan SHA-256 (`reports/source_registry.json`), serta verifikasi kunci primer dan integritas referensial (`reports/relational_audit.json`).
2. **Eligibility Filtering & Baseline Contract:** Penyaringan pesanan berstatus `delivered` (`96.470` dari `99.441` pesanan) dan penetapan kontrak dasar checkout (`11` fitur).
3. **Static Enrichment:** Penggabungan metadata produk, penjual, terjemahan kategori, dan centroid koordinat ZIP (`olist_geolocation_dataset.csv`) untuk jarak Haversine.
4. **Causal Point-in-Time History:** Pembuatan fitur agregat historis *online* (`seller`, `route`, `category`, `region` dengan prior Empirical Bayes `0.07`, kekuatan `20`) via `pd.merge_asof(..., direction='backward', allow_exact_matches=False)` (`reports/history_contract.json`).
5. **Chronological Split & Outcome-Maturity Embargo:** Pemisahan `70% / 15% / 15%` berdasarkan hari pembelian dan pembuangan `5.933` pesanan lintas-batas (`reports/frozen_split.csv`, `reports/split_summary.json`).
6. **Rolling 3-Fold Development Validation:** Evaluasi 10 kandidat (`dummy`, `logistic_base`, `logistic_static`, `cat_static`, `cat_online`, `cat_online_weighted`, `lgb_static`, `lgb_online`, `lgb_online_weighted`, `xgb_online`) pada 3 lipatan *expanding-window* (`reports/rolling_validation.csv`, `reports/validation_results.csv`).
7. **Champion Lock & Threshold Sweep:** Penguncian `logistic_base` berdasarkan **mean AP lift `1.7671`** dan penentuan ambang F1 validasi `0.049348` (`reports/champion.json`, `reports/validation_thresholds.csv`).
8. **Reused Exploratory Temporal Evaluation & Capacity Triage:** Evaluasi pada `n = 18.873` pesanan (`AP = 0.0754`, `ROC-AUC = 0.7173`), error per negara bagian (`reports/state_error_analysis.csv`), dan metrik kapasitas Top-1%/5%/10%/20% (`reports/capacity_metrics.csv`).
9. **Bootstrap Uncertainty & Permutation Importance:** Interval kepercayaan 95% berbasis *day-cluster bootstrap* (`300` replika, `reports/test_uncertainty.json`) dan kepentingan fitur pada validasi (`reports/validation_importance.csv`).
10. **Export & Reload Verification:** Ekspor `models/champion.joblib` + `models/feature_contract.json` dengan verifikasi paritas numerik pada 64 baris (`EXPORT PASS`, `rtol=1e-7, atol=1e-8`, latensi `0.1041 ms/baris`).
11. **Manifest & Verified ZIP Packaging:** Pembuatan `reports/artifact_manifest.json` dan arsip `Day54_LateDeliveryRisk_V2_Research_Artifacts.zip` (`3.436.313 bytes`, CRC PASS).

## 3. Environment Kaggle & Cara Reproduksi

- **Working Kaggle Snapshot:** [loliwibu/day-54-dataset](https://www.kaggle.com/datasets/loliwibu/day-54-dataset)
- **Sumber Hulu:** [olistbr/brazilian-ecommerce](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce) (`CC BY-NC-SA 4.0`)
- **Akselerator:** CPU-only (`SEED = 42`). Pasang dataset di Kaggle lalu pilih **Save Version -> Save & Run All** dan bandingkan hasil terhadap `reports/artifact_manifest.json`.
