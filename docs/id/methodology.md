# Metodologi & Feature Engineering — LateDelivery Risk

## 1. Perumusan Target & Batas Waktu Prediksi

Prediksi dilakukan **tepat pada saat checkout (`order_purchase_timestamp`)** sebelum pesanan diproses gudang atau diserahkan ke kurir:
$$\text{late}_i = \mathbb{I}\Big(\text{normalize}(\text{order\_delivered\_customer\_date}_i) > \text{normalize}(\text{order\_estimated\_delivery\_date}_i)\Big)$$

## 2. Tiga Kelompok Fitur yang Dieksplorasi

1. **Base Checkout Features (`11` fitur — Dipakai Champion `logistic_base`):**
   - Numerik (`10`): `item_count`, `price_total`, `freight_total`, `seller_count`, `product_count`, `promise_days`, `purchase_hour`, `purchase_weekday`, `purchase_month`, `freight_ratio`.
   - Kategorikal (`1`): `customer_state` (27 kode UF Brasil).
2. **Static Enrichment Features (Kandidat `static`):**
   - Penambahan jarak Haversine antara centroid ZIP penjual dan pelanggan, berat & volume produk, fraksi lintas-negara-bagian (`same_state_fraction`), `seller_state`, `primary_category`, dan `route_state`.
3. **Causal Point-in-Time Online History (Kandidat `online`):**
   - Tingkat keterlambatan historis terhalus (*Empirical Bayes* dengan prior `0.07` dan kekuatan `20`) per `seller`, `route`, `category`, dan `region`, ditambah volume pesanan penjual 7 hari terakhir.
   - Dihitung secara kausal menggunakan `pd.merge_asof(..., direction='backward', allow_exact_matches=False)` dengan asersi eksplisit bahwa seluruh kejadian historis selesai sebelum `order_purchase_timestamp`.

## 3. Split Kronologis & Outcome-Maturity Embargo

- Data diurutkan berdasarkan tanggal pembelian dan dibagi `70%` (Train: `53.033`), `15%` (Validation: `18.631`), dan `15%` (Evaluasi Temporal: `18.873`).
- **Outcome-Maturity Embargo:** Membuang **`5.933` pesanan** lintas-batas yang baru terkirim pada atau setelah awal split berikutnya agar tidak ada informasi label masa depan yang membocori batas evaluasi.

## 4. Pipeline Preprocessing (`models/champion.joblib`)

- Numerik: `SimpleImputer(strategy='median')` diikuti `StandardScaler()`.
- Kategorikal (`customer_state`): `SimpleImputer(strategy='most_frequent')` diikuti `OneHotEncoder(handle_unknown='ignore', sparse_output=False)`.
- Seluruh transformer di-fit secara terisolasi di dalam setiap lipatan pelatihan.
