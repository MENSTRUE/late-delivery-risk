# Assets — LateDelivery Risk

Folder ini menyimpan seluruh bukti visual nyata hasil eksperimen Kaggle (`assets/plots/`), contoh sampel prediksi (`assets/examples/`), dan tangkapan layar aplikasi live (`assets/screenshots/`).

## 1. Inventaris Aset Aktual

### `assets/plots/` (9 Grafik Terverifikasi dari Eksekusi Kaggle)

| Berkas | Sumber Split | Deskripsi & Cara Membaca |
| :--- | :--- | :--- |
| `training_monthly_profile.png` | Kohort Olist | Tren volume pesanan bulanan dan lonjakan tingkat keterlambatan pada awal 2018. |
| `training_class_distribution.png` | Train | Distribusi ketidakseimbangan kelas (`on_time` vs `late`). |
| `validation_comparison.png` | Rolling Validation | Perbandingan *Mean AP Lift* 10 model kandidat (`logistic_base` #1 di `1.7671`). |
| `validation_thresholds.png` | Validation | Kurva Precision, Recall, dan F1 terhadap ambang probabilitas (puncak F1 di `0.0493`). |
| `validation_importance.png` | Validation | Peringkat *permutation importance* fitur pada lipatan validasi. |
| `test_pr.png` | Reused Temporal Eval | Kurva Precision-Recall (`AP = 0.0754` vs baseline `3,57%`). |
| `test_roc.png` | Reused Temporal Eval | Kurva ROC (`ROC-AUC = 0.7173`). |
| `test_confusion_matrix.png` | Reused Temporal Eval | Matriks konfusi pada ambang tetap `0.0493` (`TN=10.604, FP=7.596, FN=145, TP=528`). |
| `test_calibration.png` | Reused Temporal Eval | Kurva kalibrasi skor vs frekuensi aktual (*reliability diagram*). |

### `assets/examples/` (Contoh Prediksi Nyata)
- `test_examples.csv`: 20 baris sampel nyata dari periode evaluasi temporal yang telah dibersihkan dari seluruh ID mentah (`order_id`, `customer_id`, dll.).

### `assets/screenshots/` (Status: Tersedia — 3 Tangkapan Layar Aplikasi)

| Berkas | Path Relatif (Markdown) | Keterangan |
| :--- | :--- | :--- |
| `Screenshot 2026-12-11 163140.png` | `assets/screenshots/Screenshot%202026-12-11%20163140.png` | Tangkapan layar aplikasi LateDelivery Risk (#1) |
| `Screenshot 2026-12-11 163150.png` | `assets/screenshots/Screenshot%202026-12-11%20163150.png` | Tangkapan layar aplikasi LateDelivery Risk (#2) |
| `Screenshot 2026-12-11 163201.png` | `assets/screenshots/Screenshot%202026-12-11%20163201.png` | Tangkapan layar aplikasi LateDelivery Risk (#3) |

### `assets/diagrams/`
- Saat ini berisi `.gitkeep`; diagram arsitektur dan alur inferensi dirender langsung menggunakan Mermaid pada `README.md` dan `docs/{id,en}/architecture.md`.
