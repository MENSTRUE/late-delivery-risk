# Model Card — LateDelivery Risk (`logistic_base` Champion)

## 1. Detail Model
- **Nama & Versi:** LateDelivery Risk — `logistic_base` (Day 54/100).
- **Arsitektur:** `sklearn.pipeline.Pipeline` (`ColumnTransformer` dengan `SimpleImputer` + `StandardScaler` + `OneHotEncoder(handle_unknown='ignore')` + `LogisticRegression`).
- **Artefak Tersimpan:** `models/champion.joblib` dan `models/feature_contract.json`.
- **Lisensi:** MIT (`LICENSE` repository) & BSD-3-Clause (`scikit-learn`).

## 2. Intended Use & Out-of-Scope Use
- **Penggunaan yang Dimaksudkan:** Memberikan peringkat risiko keterlambatan pada pesanan e-commerce saat checkout untuk mengisi antrean peninjauan harian beranggaran kapasitas (Top 1% / Top 5% / Top 10%).
- **Penggunaan di Luar Cakupan:** Tidak boleh dipakai sebagai keputusan otomatis pemblokiran pesanan berbasis ambang probabilitas tetap, tidak memprediksi pembatalan pesanan, dan tidak berlaku di luar domain Olist Brasil tanpa retraining lokal.

## 3. Data Pelatihan & Evaluasi
- **Train (`2016-09-15` s.d. `2018-02-23`):** `53.033` pesanan terkirim (`5,02%` terlambat).
- **Validation (`2018-02-27` s.d. `2018-05-28`):** `18.631` pesanan terkirim (`9,22%` terlambat).
- **Reused Exploratory Temporal Evaluation (`2018-05-30` s.d. `2018-08-29`):** `18.873` pesanan terkirim (`3,57%` terlambat).

## 4. Kontrak Input & Output
- **Input (11 kolom):** `item_count`, `price_total`, `freight_total`, `seller_count`, `product_count`, `promise_days`, `purchase_hour`, `purchase_weekday`, `purchase_month`, `freight_ratio`, `customer_state`.
- **Output:** Skor peringkat kontinu `[0.0, 1.0]` untuk kelas `1` (`late`). Output bersifat **uncalibrated ranking score**.

## 5. Performa Terverifikasi
- **Rolling Validation:** Mean AP Lift `1.7671`, Mean AP `0.0970`, Mean ROC-AUC `0.5974`.
- **Temporal Evaluation (`n = 18.873`):** AP `0.0754` (95% CI `[0.0632, 0.0877]`), ROC-AUC `0.7173` (95% CI `[0.6904, 0.7410]`).
- **Capacity Triage Lift:** Top 1% **`4,75x`** (`16,93%` precision), Top 5% **`2,58x`** (`9,22%` precision), Top 10% **`1,87x`** (`6,67%` precision).

## 6. Bias, Risiko & Keamanan
- **Bias Regional:** Karena tingkat keterlambatan historis berbeda drastis antar negara bagian Brasil (`MG` vs `BA`/`RJ`/`SC`), penggunaan ambang global memicu false positive tidak merata antar wilayah.
- **Keamanan Pickle:** Muat `models/champion.joblib` hanya dari sumber terverifikasi SHA-256 (`reports/artifact_manifest.json`) dengan `scikit-learn==1.6.1`.
