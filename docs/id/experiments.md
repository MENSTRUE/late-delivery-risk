# Desain Eksperimen & Model Ladder — LateDelivery Risk

## 1. Validasi Temporal Bergulir (*Rolling 3-Fold Expanding-Window Validation*)

Karena tingkat keterlambatan e-commerce Brasil mengalami fluktuasi tajam sepanjang 2017–2018, pemilihan model tidak mengandalkan satu split tunggal melainkan **3 lipatan validasi temporal bergulir** (2 lipatan internal pada periode train + lipatan validasi utama `2018-02-27` s.d. `2018-05-28`). Setiap lipatan diberi bobot setara dan dirangking berdasarkan **Mean AP Lift terhadap prevalensi masing-masing lipatan**.

## 2. Perbandingan Lengkap 10 Kandidat Model

| Peringkat | Model | Kelompok Fitur | Mean AP Lift | Mean AP | Mean ROC-AUC |
| :---: | :--- | :--- | :---: | :---: | :---: |
| **1** | **`logistic_base` (Champion)** | Checkout Base (`11` fitur) | **1.7671** | 0.0970 | 0.5974 |
| 2 | `logistic_static` | Base + Static Enrichment | 1.7633 | 0.1018 | 0.6105 |
| 3 | `cat_static` | Base + Static Enrichment | 1.7232 | **0.1082** | **0.6220** |
| 4 | `cat_online` | Base + Static + Online History | 1.6697 | 0.1057 | 0.6105 |
| 5 | `cat_online_weighted` | Base + Static + Online (Weighted) | 1.6685 | 0.1060 | 0.5849 |
| 6 | `lgb_online_weighted` | Base + Static + Online (Weighted) | 1.5534 | 0.0987 | 0.6076 |
| 7 | `lgb_online` | Base + Static + Online History | 1.4887 | 0.0972 | 0.5951 |
| 8 | `xgb_online` | Base + Static + Online History | 1.3906 | 0.0896 | 0.5674 |
| 9 | `lgb_static` | Base + Static Enrichment | 1.2303 | 0.0756 | 0.5320 |
| 10 | `dummy` | Stratified/Prior Baseline | 1.0000 | 0.0631 | 0.5000 |

| Perbandingan Model Validasi | Sapuan Ambang Validasi | Permutation Importance Validasi |
| :---: | :---: | :---: |
| ![Validation Comparison](../../assets/plots/validation_comparison.png) | ![Validation Thresholds](../../assets/plots/validation_thresholds.png) | ![Validation Importance](../../assets/plots/validation_importance.png) |

## 3. Mengapa `logistic_base` Terpilih sebagai Champion

- **Stabilitas di Bawah Pergeseran Rezim:** Model GBDT dengan fitur historis *online* (`cat_online`, `lgb_online`, `xgb_online`) mencapai skor tinggi pada lipatan yang stabil tetapi mengalami penurunan tajam pada lipatan ke-2 saat pola gangguan pengiriman berubah.
- **Regularisasi & Kesederhanaan:** `logistic_base` mempertahankan *Mean AP Lift* tertinggi (`1.7671`) lintas seluruh lipatan dengan waktu latih dan inferensi sangat cepat (`0.1041 ms/baris`), sehingga dikunci sebagai champion resmi pada `reports/champion.json` dengan ambang F1 validasi `0.049348`.
