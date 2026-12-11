# Day 54/100 — LateDelivery Risk

Sistem penilaian risiko keterlambatan pengiriman e-commerce tepat pada saat pesanan dibuat (*order-placement late-delivery risk scoring*, bersyarat pada pesanan terkirim), dilengkapi audit relasional 9 tabel Olist, fitur historis kausal *point-in-time*, validasi temporal bergulir (*rolling expanding-window validation*), *outcome-maturity embargo*, antrean triage berbasis kapasitas harian (*capacity-budgeted top-k triage*), API FastAPI modular, serta konsol operasional interaktif React + TypeScript + Tailwind CSS + Recharts.

> **Navigasi Bahasa & Dokumentasi Lengkap:**
> [Indeks Dokumentasi](docs/README.md) | [Dokumentasi Lengkap Bahasa Indonesia](docs/id/README.md) | [Complete English Documentation](docs/en/README.md) | [Aturan Engineering AI Agent](AGENTS.md)

---

## Pratinjau Aplikasi (*Application Screenshots*)

Tangkapan layar antarmuka konsol **LateDelivery Risk** (`React + TypeScript + Tailwind CSS + Recharts`) yang terhubung langsung ke backend FastAPI (`:8000`) dan model `models/champion.joblib` (`logistic_base`) dari direktori `assets/screenshots/`:

![LateDelivery Risk Console Screenshot 1](assets/screenshots/Screenshot%202026-12-11%20163140.png)
*Tangkapan layar 1 (`assets/screenshots/Screenshot 2026-12-11 163140.png`).*

![LateDelivery Risk Console Screenshot 2](assets/screenshots/Screenshot%202026-12-11%20163150.png)
*Tangkapan layar 2 (`assets/screenshots/Screenshot 2026-12-11 163150.png`).*

![LateDelivery Risk Console Screenshot 3](assets/screenshots/Screenshot%202026-12-11%20163201.png)
*Tangkapan layar 3 (`assets/screenshots/Screenshot 2026-12-11 163201.png`).*

---

## 1. Identitas Proyek

| Atribut | Nilai Terverifikasi |
| :--- | :--- |
| **Nama Proyek** | LateDelivery Risk |
| **Seri Portofolio** | 100 Days of Projects — Day 54/100 |
| **Repository GitHub** | `https://github.com/MENSTRUE/late-delivery-risk.git` |
| **Domain Masalah** | Klasifikasi Biner & Peringkat Risiko Keterlambatan Pengiriman E-Commerce (Brasil / Olist) |
| **Model Champion** | `logistic_base` (`SimpleImputer` + `StandardScaler` + `OneHotEncoder` + `LogisticRegression`) |
| **Status Saat Ini** | Prototipe Riset & Aplikasi Full-Stack Lokal Terverifikasi (Fase 0–3 Selesai & Teruji `8/8 pytest` + `vite build` + 3 Screenshot; Deployment Produksi Pending) |
| **Bahasa Utama Dokumentasi** | Bahasa Indonesia (dengan padanan setara 1:1 Bahasa Inggris di `docs/en/`) |

---

## 2. Ringkasan Profesional (*Professional Overview*)

**LateDelivery Risk** membangun alur kerja ilmu data dan rekayasa perangkat lunak end-to-end untuk memprioritaskan pesanan e-commerce yang berisiko tiba melewati tanggal estimasi janji pengiriman (`order_estimated_delivery_date`), **tepat pada saat pelanggan melakukan checkout (`order_purchase_timestamp`)**. Proyek ini mengaudit seluruh 9 tabel relasional Olist (`99.441` pesanan mentah -> `96.470` pesanan terkirim yang memenuhi syarat), menerapkan *outcome-maturity embargo* yang membuang `5.933` pesanan lintas-batas split, membandingkan 10 konfigurasi model lintas 3 lipatan validasi temporal bergulir, membuktikan paritas muat ulang model (`EXPORT PASS`, `0.1041 ms/baris`), serta menyajikan inferensi dan simulasi antrean berbasis kapasitas melalui FastAPI (`backend/`) dan konsol React (`frontend/`).

---

## 3. Ringkasan Eksekutif (*Executive Summary*)

* **Audit & Split Data:** Dari `99.441` pesanan mentah pada 9 tabel relasional Olist, diperoleh `96.470` pesanan terkirim (`6,77%` terlambat). Setelah *outcome-maturity embargo* (`5.933` pesanan lintas-batas dibuang), data terbagi menjadi **Train `53.033`** (`5,02%` terlambat), **Validation `18.631`** (`9,22%` terlambat), dan **Reused Exploratory Temporal Evaluation `18.873`** (`3,57%` terlambat).
* **Seleksi Model (Rolling 3-Fold Validation):** `logistic_base` meraih **Mean AP Lift `1.7671`** tertinggi di antara 10 kandidat (mengungguli `logistic_static` `1.7633`, `cat_static` `1.7232`, `cat_online` `1.6697`, `lgb_online` `1.4887`, dan `xgb_online` `1.3906`).
* **Evaluasi Temporal (`n = 18.873`, bukan blind holdout baru):** AP **`0.0754`** (95% CI `[0.0632, 0.0877]`), ROC-AUC **`0.7173`** (95% CI `[0.6904, 0.7410]`), Brier Score `0.0343`, Log Loss `0.1491`. Dengan ambang tetap validasi (`0.0493`), F1 `0.1200`, Precision `6,50%`, Recall `78,45%`, Balanced Accuracy `0.6836`.
* **KPI Operasional Utama (Capacity-Based Top-K Triage):**
  * **Top 1%** (`189` pesanan): Precision **`16,93%`**, Recall `4,75%`, **Lift `4,75x`** terhadap base rate `3,57%`.
  * **Top 5%** (`944` pesanan): Precision **`9,22%`**, Recall `12,93%`, **Lift `2,58x`**.
  * **Top 10%** (`1.888` pesanan): Precision **`6,67%`**, Recall `18,72%`, **Lift `1,87x`**.
  * **Top 20%** (`3.775` pesanan): Precision **`6,28%`**, Recall `35,22%`, **Lift `1,76x`**.
* **Pelajaran Produk (*Verify*):** Pergeseran prevalensi `2,58x` antara periode validasi (`9,22%`) dan periode evaluasi (`3,57%`) serta variasi galat ekstrem antar negara bagian (`MG 4,6%` vs `BA 86,1%`) membuat ambang tetap global menghasilkan terlalu banyak alarm palsu (`43%` pesanan terflag). Oleh karena itu, model wajib diterapkan sebagai **antrean verifikasi harian beranggaran kapasitas (Top-K)** yang diverifikasi operator manusia, bukan pemicu otomatis berbasis ambang tetap.

---

## 4. Pernyataan Masalah Dunia Nyata (*Real-World Problem Statement*)

Keterlambatan pengiriman e-commerce memicu keluhan pelanggan, pembatalan berulang, dan biaya kompensasi logistik. Tim operasional gudang/pengiriman memiliki kapasitas peninjauan harian yang terbatas, sehingga mereka membutuhkan skor peringkat risiko **sebelum proses pemenuhan dimulai** (*pre-fulfillment*) tanpa membocorkan informasi pasca-checkout (`order_status`, stempel waktu penyerahan ke kurir, atau ulasan pelanggan) dan tetap efektif saat tingkat keterlambatan dasar (*base rate*) berfluktuasi akibat gangguan logistik musiman.

---

## 5. Target Pengguna & Kasus Penggunaan (*Target Users & Use Cases*)

* **Manajer Operasional & Tim Fulfillment E-Commerce:** Mengalokasikan kapasitas tim verifikasi harian (misal Top 5% atau Top 10% pesanan paling berisiko) untuk intervensi proaktif sebelum keterlambatan terjadi.
* **Analis Rantai Pasok & Perencana SLA Regional:** Membandingkan sensitivitas risiko antar 27 negara bagian UF Brasil dan mensimulasikan dampak jendela janji pengiriman (`promise_days`) terhadap risiko keterlambatan.
* **AI/ML Engineer & Data Scientist:** Referensi pipeline audit relasional multi-tabel, pembuatan fitur historis kausal (`merge_asof` mundur ketat), *outcome-maturity embargo*, dan evaluasi *capacity triage* di bawah *prevalence drift*.

---

## 6. Tujuan & Pertanyaan Penelitian (*Objectives & Research Questions*)

1. **RQ1 (Integritas Relasional & Anti-Leakage):** Bagaimana mengaudit 9 tabel Olist dan merekonstruksi agregat historis penjual/rute/kategori tanpa membocorkan informasi masa depan?
2. **RQ2 (Kompleksitas Fitur vs Generalisasi Temporal):** Apakah fitur pengayaan statis (jarak Haversine, dimensi/berat produk) dan agregat historis *online* mampu mengungguli fitur dasar saat checkout pada validasi temporal bergulir?
3. **RQ3 (Stabilitas Ambang vs Capacity Triage):** Seberapa besar dampak pergeseran prevalensi (`9,22%` -> `3,57%`) terhadap ambang F1 tetap dibandingkan kebijakan peringkat kapasitas Top-K?
4. **RQ4 (Serving Parity & Aplikasi):** Dapatkah bundel champion `logistic_base` melayani API FastAPI dan konsol simulasi interaktif dengan paritas numerik penuh dan penolakan input leakage otomatis?

---

## 7. Ruang Lingkup & Non-Goals (*Scope & Non-Goals*)

* **Dalam Ruang Lingkup (*In-Scope*):**
  * Penilaian risiko keterlambatan biner (`late = 1` jika `order_delivered_customer_date.normalize() > order_estimated_delivery_date.normalize()`), bersyarat pada pesanan yang terkirim.
  * 11 fitur pra-pemenuhan terverifikasi pada kontrak `logistic_base` (`10` numerik + `1` kategorikal `customer_state`).
  * Layanan API FastAPI dan konsol triase interaktif React + Tailwind + Recharts.
* **Di Luar Ruang Lingkup (*Non-Goals*):**
  * Tidak memprediksi pembatalan pesanan atau paket hilang (karena model dilatih bersyarat pada pesanan terkirim).
  * Tidak mengklaim probabilitas terkalibrasi secara ketat (skor adalah sinyal peringkat *uncalibrated*).
  * Tidak mengekspor maupun mengklaim kompatibilitas ONNX.
  * Tidak mencakup autentikasi produksi, TLS publik, atau integrasi ERP/WMS langsung.

---

## 8. Before–Now–Next

| Tahap | Kondisi & Bukti |
| :--- | :--- |
| **Before** | 9 tabel CSV mentah Olist (`99.441` pesanan) tanpa audit integritas kunci, berisiko tinggi terkena *post-checkout leakage* dan *label maturation leakage*, serta rentan *false alarm* akibat pergeseran prevalensi. |
| **Now** | Pipeline riset 11 bagian terverifikasi di Kaggle (`SEED = 42`), champion `logistic_base` (`Mean AP Lift = 1.7671`, `Top-5% Lift = 2.58x`, `EXPORT PASS`), artefak & laporan tersimpan di GitHub, backend FastAPI lulus `8/8 pytest`, frontend React + Recharts terbuild (`dist/`), dan 3 tangkapan layar terarsip di `assets/screenshots/`. |
| **Next** | Menambahkan kolom skor mentah pada contoh `assets/examples/test_examples.csv` agar persentil kohort (`cohort_percentile`) aktif langsung pada `/health`, menambahkan uji E2E browser Playwright, serta menyiapkan Dockerfile + GitHub Actions CI. |

---

## 9. Status Implementasi Saat Ini (*Current Implementation Status*)

| Komponen / Fase | Status | Bukti Verifikasi |
| :--- | :--- | :--- |
| **Phase 0 — Struktur FIXED STANDARD & Git** | Selesai & Terverifikasi | Push sukses ke `MENSTRUE/late-delivery-risk` sesuai hierarki standar. |
| **Phase 1 — Notebook Kaggle, Model & Evaluasi** | Selesai & Terverifikasi | 11 bagian dijalankan penuh; `EXPORT PASS` (`64` baris, `0.1041 ms/row`); ZIP CRC PASS (`3.436.313 bytes`). |
| **Phase 2 — Backend FastAPI (`backend/`)** | Selesai & Teruji | `pytest -v`: **`8 passed, 1 warning in 3.48s`** (Python `3.11.9`, `scikit-learn==1.6.1`, `scipy==1.17.1`, `pandas==2.3.3`). |
| **Phase 3 — Frontend React + Recharts (`frontend/`)** | Selesai & Teruji | `tsc -b && vite build` sukses (`3.65s`, `1995 modules transformed`); aplikasi berjalan live di `localhost:5174` terhubung ke `:8000`. |
| **Phase 4 — Bukti Screenshot & Deployment Produksi** | Sebagian Selesai | 3 screenshot aplikasi asli terarsip di `assets/screenshots/`; kontainerisasi Docker & CI produksi masih direncanakan. |

---

## 10. Fitur Utama & Tingkat Kematangan (*Key Features & Feature Maturity*)

| Fitur | Lokasi | Tingkat Kematangan |
| :--- | :--- | :--- |
| Audit relasional 9 tabel Olist & penyaringan kelayakan (`96.470` pesanan) | `notebooks/day54_late_delivery_risk.ipynb` | Terverifikasi |
| Fitur historis kausal *point-in-time* (`merge_asof` mundur ketat) & *embargo* (`5.933` dibuang) | `notebooks/day54_late_delivery_risk.ipynb` | Terverifikasi |
| Rolling 3-fold validation 10 model & penguncian champion `logistic_base` | `models/champion.joblib`, `reports/champion.json` | Terverifikasi (`EXPORT PASS`) |
| Single order risk scoring + percentile & tier (`POST /api/v1/predict`) | `backend/app/api/routes/risk.py` | Terverifikasi (`pytest`) |
| Strict post-checkout leakage guard (`extra="forbid"`, HTTP `422`) | `backend/app/schemas/risk.py` | Terverifikasi (`pytest`) |
| Counterfactual sensitivity sweep 21 window & 27 negara bagian (`POST /api/v1/predict/sensitivity`) | `backend/app/services/risk_service.py` | Terverifikasi (`pytest`) |
| Capacity-budgeted Top-K batch ranking (`POST /api/v1/triage/batch` & `GET /api/v1/triage/sample`) | `backend/app/services/risk_service.py` | Terverifikasi (`pytest`) |
| Kartogram 27 negara bagian Brasil, kurva sensitivitas Recharts, antrean kapasitas + CSV export, dan panel Drift & Audit Bench | `frontend/src/components/*.tsx`, `frontend/src/pages/RiskTriageConsole.tsx` | Terverifikasi Live & Build |

---

## 11. Arsitektur Sistem (*System Architecture*)

```mermaid
flowchart LR
    subgraph Research["Phase 1: Offline Kaggle Pipeline (CPU, SEED=42)"]
        RAW["9 Relational Olist CSVs\n(99,441 raw orders)"] --> AUDIT["Relational & Eligibility Audit\n(96,470 delivered orders)"]
        AUDIT --> FEAT["Point-in-Time Causal Features\n+ Outcome-Maturity Embargo (-5,933)"]
        FEAT --> VAL["Rolling 3-Fold Validation\n(10 Candidates -> logistic_base)"]
        VAL --> EXP["Export & Reload Check\nchampion.joblib + feature_contract.json"]
    end

    subgraph Runtime["Phase 2 & 3: Local Full-Stack Application"]
        EXP -->|"models/ & reports/"| API["FastAPI Backend (:8000)\nRiskModelRuntime + Pydantic Guard"]
        API -->|"REST JSON (CORS :5173/:5174)"| UI["React + Tailwind + Recharts (:5174)\n27-UF Map | Sensitivity | Top-K Queue | Audit"]
    end
```

Detail alur data, struktur modul backend/frontend, dan kontrak endpoint API tersedia pada [Arsitektur Sistem (ID)](docs/id/architecture.md) dan [System Architecture (EN)](docs/en/architecture.md).

---

## 12. Alur Kerja End-to-End (*End-to-End Workflow*)

1. **Provenance & Relational Audit:** Memeriksa keunikan kunci primer (`order_id`, `customer_id`, `(order_id, order_item_id)`) dan integritas referensial seluruh 9 berkas CSV Olist.
2. **Eligibility Filtering:** Menyaring hanya pesanan berstatus `delivered` dengan stempel waktu lengkap (`96.470` dari `99.441` pesanan).
3. **Feature Engineering & Causal Replay:** Membangun fitur dasar checkout (`11` kolom), fitur pengayaan statis (jarak Haversine, berat/volume), serta agregat historis *online* menggunakan `merge_asof(..., direction='backward', allow_exact_matches=False)`.
4. **Chronological Split & Outcome-Maturity Embargo:** Membagi data `70% / 15% / 15%` berdasarkan hari pembelian dan membuang `5.933` pesanan lintas-batas yang belum selesai saat batas split berikutnya dimulai.
5. **Rolling Development Validation:** Mengevaluasi 10 model pada 3 lipatan *expanding-window* dan memilih champion berdasarkan **mean AP lift** tertinggi (`logistic_base = 1.7671`).
6. **Reused Exploratory Temporal Evaluation & Capacity Triage:** Mengevaluasi champion pada periode temporal akhir (`n = 18.873`) dengan pelaporan jujur bahwa periode ini sudah pernah diamati pada iterasi baseline sebelumnya, serta menghitung metrik Top-1%/5%/10%/20%.
7. **Reload Verification & Full-Stack Serving:** Memverifikasi paritas reload `champion.joblib` (`EXPORT PASS`) dan menyajikannya melalui FastAPI (`:8000`) ke konsol React (`:5174`).

---

## 13. Sumber Dataset & Provenance (*Dataset Sources & Provenance*)

* **Sumber Resmi (Upstream):** [Brazilian E-Commerce Public Dataset by Olist (Kaggle)](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce)
* **Working Kaggle Snapshot (Digunakan dalam Eksperimen):** [loliwibu/day-54-dataset](https://www.kaggle.com/datasets/loliwibu/day-54-dataset)
* **Lokasi Penyimpanan:** Di-mount pada Kaggle di `/kaggle/input/datasets/loliwibu/day-54-dataset` (dengan fallback `/kaggle/input/day-54-dataset`). Sesuai aturan FIXED STANDARD, folder `datasets/` **tidak dibuat** di GitHub; inventaris dan checksum SHA-256 ke-9 file CSV mentah tercatat di `reports/source_registry.json`.

---

## 14. Lisensi Dataset & Atribusi (*Dataset Licensing & Attribution*)

* **Atribusi Dataset:** Olist & André Sionek (*Brazilian E-Commerce Public Dataset*).
* **Lisensi Dataset:** Tercantum sebagai **`CC BY-NC-SA 4.0`** (Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International) pada halaman sumber dataset; verifikasi hak penggunaan dan ketentuan snapshot sebelum redistribusi atau penggunaan komersial.
* Lihat Dataset Card lengkap di [Dataset Provenance & Dataset Card (ID)](docs/id/dataset_provenance.md) dan [Dataset Provenance & Dataset Card (EN)](docs/en/dataset_provenance.md).

---

## 15. Discovery & Audit Dataset (*Dataset Discovery & Audit*)

| Tabel CSV Olist | Jumlah Baris | Kunci Utama | Status Audit |
| :--- | ---: | :--- | :--- |
| `olist_orders_dataset.csv` | 99.441 | `order_id` | Unik 100%; `96.478` delivered, `2.963` non-delivered (`shipped 1.107`, `canceled 625`, `unavailable 609`, dll.) |
| `olist_order_items_dataset.csv` | 112.650 | `(order_id, order_item_id)` | Unik 100%; agregasi per `order_id` |
| `olist_customers_dataset.csv` | 99.441 | `customer_id` | Unik 100%; sumber `customer_state` & `customer_zip_code_prefix` |
| `olist_products_dataset.csv` | 32.951 | `product_id` | Digunakan untuk fitur berat/volume/kategori kandidat `static` |
| `olist_sellers_dataset.csv` | 3.095 | `seller_id` | Digunakan untuk `seller_state` & jarak Haversine kandidat `static` |
| `olist_geolocation_dataset.csv` | 1.000.163 | `geolocation_zip_code_prefix` | Diagregasi menjadi centroid koordinat per prefiks kode pos |
| `product_category_name_translation.csv` | 71 | `product_category_name` | Pemetaan nama kategori Portugis ke Inggris |
| `olist_order_payments_dataset.csv` | 103.886 | `(order_id, payment_sequential)` | Diaudit; **dikecualikan dari fitur** untuk mencegah *post-checkout leakage* |
| `olist_order_reviews_dataset.csv` | 99.224 | `review_id` | Diaudit; **dikecualikan dari fitur** karena dibuat setelah pengiriman |

Setelah menyaring status `delivered` dan membuang `8` pesanan dengan stempel waktu hilang, diperoleh **`96.470` pesanan eligible** (`89.936` tepat waktu, `6.534` terlambat; prevalensi keseluruhan **`6,77%`**). Rincian lengkap tersimpan di `reports/relational_audit.json` dan `reports/eligibility_audit.csv`.

![Profil Bulanan Pesanan Eligible](assets/plots/training_monthly_profile.png)
*Gambar 1: Profil volume pesanan bulanan dan fluktuasi tingkat keterlambatan historis pada kohort Olist (`assets/plots/training_monthly_profile.png`).*

---

## 16. Definisi Label / Kelas (*Label / Class Definitions*)

* **Tipe Tugas:** Klasifikasi biner & peringkat risiko (*risk ranking*).
* **Definisi Label (`late`):**
  $$\text{late} = \mathbb{I}\Big(\text{normalize}(\text{order\_delivered\_customer\_date}) > \text{normalize}(\text{order\_estimated\_delivery\_date})\Big)$$
  * `0` (`on_time`): Pesanan tiba pada atau sebelum tanggal kalender estimasi janji pengiriman (`89.936` pesanan keseluruhan).
  * `1` (`late`): Pesanan tiba melewati tanggal kalender estimasi janji pengiriman (`6.534` pesanan keseluruhan).

![Distribusi Kelas pada Data Latih](assets/plots/training_class_distribution.png)
*Gambar 2: Ketidakseimbangan kelas (`on_time` vs `late`) pada split pelatihan (`assets/plots/training_class_distribution.png`).*

---

## 17. Pembersihan Data & Preprocessing (*Data Cleaning & Preprocessing*)

* **Kontrak Fitur Champion (`logistic_base` — 11 Fitur):**
  * **Numerik (`10`):** `item_count`, `price_total`, `freight_total`, `seller_count`, `product_count`, `promise_days`, `purchase_hour`, `purchase_weekday`, `purchase_month`, `freight_ratio` ($\frac{\text{freight\_total}}{\text{price\_total} + \text{freight\_total}}$).
  * **Kategorikal (`1`):** `customer_state` (27 kode negara bagian UF Brasil).
* **Pipeline Preprocessing (`ColumnTransformer`):**
  * Cabang numerik: `SimpleImputer(strategy='median')` -> `StandardScaler()`.
  * Cabang kategorikal: `SimpleImputer(strategy='most_frequent')` -> `OneHotEncoder(handle_unknown='ignore', sparse_output=False)`.
  * Seluruh transformer di-fit **secara ketat hanya di dalam fold pelatihan** tanpa menyentuh data validasi maupun evaluasi.

---

## 18. Pembagian Dataset & Distribusi Sampel (*Dataset Split & Sample Distribution*)

Split kronologis berdasarkan hari pembelian (`70%` / `15%` / `15%`), diikuti *outcome-maturity embargo* yang membuang **`5.933` pesanan** (`96.470 -> 90.537`) yang waktu pengiriman aktualnya jatuh pada atau setelah awal periode split berikutnya:

| Split | Rentang Tanggal Pembelian | Jumlah Pesanan | Pesanan Terlambat | Prevalensi Late | Peran |
| :--- | :--- | ---: | ---: | :---: | :--- |
| **Train** | `2016-09-15` s.d. `2018-02-23` | 53.033 | 2.662 | 5,02% | Pelatihan model & fitting transformer |
| **Validation** | `2018-02-27` s.d. `2018-05-28` | 18.631 | 1.718 | **9,22%** | Seleksi champion & kalibrasi ambang F1 |
| **Reused Exploratory Temporal Test** | `2018-05-30` s.d. `2018-08-29` | 18.873 | 674 | **3,57%** | Evaluasi temporal & capacity triage |
| **Embargo Excluded** | Lintas batas Train->Val & Val->Test | 5.933 | — | — | Dibuang untuk mencegah kebocoran label masa depan |

---

## 19. Audit Duplikasi & Kebocoran Data (*Duplicate / Leakage Assessment*)

* **Keunikan Entitas:** Terverifikasi `0` duplikat `order_id` dan `0` duplikat `customer_id` pada tabel utama (`reports/relational_audit.json`).
* **Pencegahan Leakage Pasca-Checkout:** Kolom `order_status`, `order_approved_at`, `order_delivered_carrier_date`, `order_delivered_customer_date`, `shipping_limit_date`, `review_score`, `payment_value`, serta ID mentah dilarang masuk fitur dan ditolak otomatis dengan HTTP `422` oleh skema Pydantic API (`ConfigDict(extra="forbid")`).
* **Pencegahan Leakage Temporal:** Fitur historis kandidat `online` dihitung menggunakan `pd.merge_asof(..., direction='backward', allow_exact_matches=False)` dengan asersi eksplisit `event_time < order_purchase_timestamp`; ditambah *outcome-maturity embargo* lintas batas split.
* **Keterbatasan Audit:** Tabel produk, penjual, dan geolokasi ZIP tidak memiliki riwayat versi waktu sehingga digunakan sebagai proksi retrospektif; selain itu belum dilakukan audit klasterisasi entitas berulang (*repeated customer/seller clustering*).

---

## 20. Arsitektur Model (*Model Architecture*)

Champion model adalah **`logistic_base`**, sebuah `sklearn.pipeline.Pipeline` yang menggabungkan:
1. `ColumnTransformer(verbose_feature_names_out=False)` dengan imputasi median + `StandardScaler` pada 10 fitur numerik checkout, serta imputasi modus + `OneHotEncoder(handle_unknown='ignore', sparse_output=False)` pada `customer_state`.
2. `LogisticRegression` terregularisasi L2 yang menghasilkan skor peringkat risiko kontinu `predict_proba(X)[:, 1]`.

---

## 21. Desain Eksperimen & Baseline (*Experiment Design & Baselines*)

Sepuluh kandidat tetap (*fixed configurations*) dievaluasi pada **3 lipatan validasi temporal bergulir** (*expanding-window folds*: 2 lipatan internal pada train + lipatan validasi utama `2018-02-27..2018-05-28`), diberi bobot setara per lipatan:

1. `dummy`: Baseline stratifikasi/konstan (`AP Lift = 1.0000`).
2. `logistic_base` & `logistic_static`: Regresi logistik pada fitur checkout dasar (`11` kolom) vs fitur + pengayaan statis Haversine/produk.
3. `cat_static`, `cat_online`, `cat_online_weighted`: CatBoost pada fitur statis dan fitur historis *online* (dengan dan tanpa bobot kelas).
4. `lgb_static`, `lgb_online`, `lgb_online_weighted`: LightGBM pada fitur statis dan historis *online*.
5. `xgb_online`: XGBoost pada fitur historis *online*.

---

## 22. Konfigurasi Pelatihan (*Training Configuration*)

* **Reproducibility & Compute:** CPU-only (`SEED = 42`), zero-warning pandas output (`set_output(transform='pandas')`).
* **Versi Environment Kaggle (`reports/environment.json`):** Python `3.13.16`, Pandas `2.3.3`, NumPy `2.1.3`, scikit-learn `1.6.1`, CatBoost `1.2.10`, LightGBM `4.6.0`, XGBoost `3.4.1`, joblib `1.6.0`.

---

## 23. Logika Seleksi Champion (*Champion Model Selection Logic*)

Aturan seleksi dikunci sebelum menjalankan eksperimen:
1. Peringkatkan seluruh 10 kandidat berdasarkan **Mean AP Lift terhadap prevalensi masing-masing lipatan validasi** (agar tidak bias terhadap lipatan dengan base rate tinggi).
2. `logistic_base` menang dengan **Mean AP Lift `1.7671`**, mengungguli model GBDT kompleks yang mengalami penurunan performa tajam saat rezim keterlambatan berubah pada lipatan ke-2.
3. Pilih ambang biner (`0.049348`) yang memaksimalkan F1 pada grid validasi tetap (`tie-break`: ambang lebih tinggi), sekaligus menetapkan **Capacity Top-K Ranking** sebagai kebijakan operasional utama.

---

## 24. Metrik Validasi (*Rolling 3-Fold Validation Metrics*)

| Peringkat | Model | Mean AP Lift | Mean AP | Mean ROC-AUC |
| :---: | :--- | :---: | :---: | :---: |
| **1** | **`logistic_base` (Champion)** | **1.7671** | 0.0970 | 0.5974 |
| 2 | `logistic_static` | 1.7633 | 0.1018 | 0.6105 |
| 3 | `cat_static` | 1.7232 | **0.1082** | **0.6220** |
| 4 | `cat_online` | 1.6697 | 0.1057 | 0.6105 |
| 5 | `cat_online_weighted` | 1.6685 | 0.1060 | 0.5849 |
| 6 | `lgb_online_weighted` | 1.5534 | 0.0987 | 0.6076 |
| 7 | `lgb_online` | 1.4887 | 0.0972 | 0.5951 |
| 8 | `xgb_online` | 1.3906 | 0.0896 | 0.5674 |
| 9 | `lgb_static` | 1.2303 | 0.0756 | 0.5320 |
| 10 | `dummy` | 1.0000 | 0.0631 | 0.5000 |

| Perbandingan Model Validasi | Sapuan Ambang Validasi (*Threshold Sweep*) | Feature Importance Validasi |
| :---: | :---: | :---: |
| ![Validation Comparison](assets/plots/validation_comparison.png) | ![Validation Thresholds](assets/plots/validation_thresholds.png) | ![Validation Importance](assets/plots/validation_importance.png) |

---

## 25. Metrik Evaluasi Temporal (`2018-05-30` s.d. `2018-08-29`, `n = 18.873`)

> **Pengungkapan Integritas Ilmiah (*Non-Blind Reused Evaluation*):** Periode temporal ini (`n = 18.873`, prevalensi keterlambatan `3,57%`) telah diamati pada iterasi baseline sebelumnya dan dilaporkan secara transparan sebagai **evaluasi temporal eksploratif yang digunakan ulang**, bukan sebagai *blind test* baru.

### A. Metrik Peringkat, Probabilistik & Ambang Tetap (`0.049348`)

| Dimensi Evaluasi | Metrik | Nilai Terverifikasi |
| :--- | :--- | :---: |
| **Ranking** | Average Precision (AP) | **0.0754** (95% day-cluster CI `[0.0632, 0.0877]`) |
| **Ranking** | ROC-AUC | **0.7173** (95% day-cluster CI `[0.6904, 0.7410]`) |
| **Probabilistik** | Brier Score / Log Loss | `0.0343` / `0.1491` |
| **Ambang Tetap (`0.0493`)** | Precision / Recall / F1 | `6,50%` / `78,45%` / `0.1200` |
| **Ambang Tetap (`0.0493`)** | Balanced Accuracy | `0.6836` |

### B. KPI Operasional Utama: Capacity-Based Top-K Triage (`reports/capacity_metrics.csv`)

| Kapasitas Review Harian | Pesanan Ditandai | Precision@K | Recall@K | Lift vs Base Rate (`3,57%`) |
| :--- | ---: | :---: | :---: | :---: |
| **Top 1%** | 189 | **16,93%** | 4,75% | **4,75x** |
| **Top 5%** | 944 | **9,22%** | 12,93% | **2,58x** |
| **Top 10%** | 1.888 | **6,67%** | 18,72% | **1,87x** |
| **Top 20%** | 3.775 | **6,28%** | 35,22% | **1,76x** |

---

## 26. Metrik Per-Kelas & Confusion Matrix (`Ambang 0.049348`)

Pada ambang F1 validasi tetap (`0.049348`), matriks konfusi pada `18.873` pesanan evaluasi adalah:

| Aktual \ Prediksi | Prediksi `on_time` (`0`) | Prediksi `late` (`1`) | Total Aktual | Recall Kelas |
| :--- | ---: | ---: | ---: | :---: |
| **Aktual `on_time` (`0`)** | **10.604** (TN) | **7.596** (FP) | 18.200 | 58,26% (Specificity) |
| **Aktual `late` (`1`)** | **145** (FN) | **528** (TP) | 673–674* | **78,45%** (Sensitivity) |
| **Total Prediksi** | 10.749 | 8.124 (`43,05%`) | **18.873** | Precision `late`: **6,50%** |

*\*Catatan: jumlah positif aktual `TP + FN = 673` (`3,566%` dari `18.873` baris, dibulatkan `3,57%` pada laporan ringkasan).*

![Confusion Matrix Evaluasi Temporal](assets/plots/test_confusion_matrix.png)
*Gambar 4: Matriks konfusi pada ambang tetap `0.0493` yang memperlihatkan lonjakan False Positive (`7.596` pesanan) akibat penurunan prevalensi dari `9,22%` menjadi `3,57%` (`assets/plots/test_confusion_matrix.png`).*

---

## 27. Analisis Error & Interpretasi Hasil (*Error Analysis & Results Interpretation*)

| Kurva Precision-Recall | Kurva ROC | Kurva Kalibrasi |
| :---: | :---: | :---: |
| ![PR Curve](assets/plots/test_pr.png) | ![ROC Curve](assets/plots/test_roc.png) | ![Calibration Curve](assets/plots/test_calibration.png) |

* **Mengapa Ambang Tetap Gagal di Produksi:** Prevalensi keterlambatan pada validasi (`9,22%`, bertepatan dengan gangguan logistik Brasil awal 2018) adalah `2,58x` lebih tinggi dibanding periode evaluasi berikutnya (`3,57%`). Akibatnya, ambang `0.0493` menandai `43,05%` pesanan (`8.124` dari `18.873`), menghasilkan `7.596` alarm palsu.
* **Ketimpangan Galat Regional (`reports/state_error_analysis.csv`):** Tingkat galat pada ambang tetap bervariasi ekstrem antar negara bagian: `MG` (`4,6%`), `PR` (`18,6%`), dan `SP` (`29,0%`) jauh lebih rendah dibanding `RJ` (`76,5%`), `ES` (`79,0%`), `SC` (`80,0%`), dan `BA` (`86,1%`).
* **Pelajaran Produk (*Verify*):** Verifikasi metrik di bawah pergeseran prevalensi dan periksa kegagalan per wilayah sebelum peluncuran. Gunakan skor model sebagai **antrean peringkat beranggaran kapasitas Top-K** (misal Top 5% dengan lift `2,58x`) yang ditinjau operator manusia.

---

## 28. Artefak Model & Kontrak Inferensi (*Model Artifacts & Inference Contracts*)

| Berkas | Deskripsi & Kontrak |
| :--- | :--- |
| `models/champion.joblib` | Bundel `sklearn.pipeline.Pipeline` (`logistic_base`) terverifikasi `EXPORT PASS` (`64` baris, `rtol=1e-7, atol=1e-8`, latensi CPU teramortisasi `0.1041 ms/baris`). |
| `models/feature_contract.json` | Kontrak 11 kolom input (`10` numerik + `customer_state`), urutan kelas `[0, 1]`, pengungkapan skor uncalibrated, dan rekomendasi kebijakan capacity triage. |
| `reports/artifact_manifest.json` | Manifest integritas seluruh artefak beserta ukuran byte dan hash **SHA-256** (verifikasi lokal via `Get-FileHash`; hash mentah tersimpan di JSON). |

---

## 29. Kemampuan Backend & API (*Backend & API Capabilities*)

Backend modular **FastAPI** (`backend/app/`) memuat `models/champion.joblib` satu kali saat *lifespan startup* dan menegakkan anti-leakage (`ConfigDict(extra="forbid")`):

| Method & Endpoint | Fungsi | Validasi & Output |
| :--- | :--- | :--- |
| `GET /health` | Status kesehatan layanan & model | `status`, `model_loaded`, `champion_name`, `feature_count` (`11`), `fixed_threshold`, `reference_cohort_size`. |
| `GET /api/v1/states` | Daftar 27 negara bagian UF Brasil | `uf`, `name`, `region`, serta koordinat kartogram `(col, row)`. |
| `POST /api/v1/predict` | Skor risiko pesanan tunggal | Menolak kolom pasca-checkout & kode UF ilegal dengan HTTP `422`; mengembalikan `risk_score`, `cohort_percentile`, `triage_tier`, `freight_ratio`. |
| `POST /api/v1/predict/sensitivity` | Kurva kontrafaktual 21 window & 27 UF | Inferensi vektorisasi untuk `promise_days` (`4..44`) dan seluruh 27 negara bagian. |
| `POST /api/v1/triage/batch` | Peringkat antrean Top-K beranggaran kapasitas | Mengurutkan hingga 200 pesanan dan menghitung pengurangan alarm vs ambang tetap. |
| `GET /api/v1/triage/sample` | Simulasi shift harian (membaca `assets/examples/test_examples.csv`) | Mengembalikan antrean terurut Top-K siap pakai di UI. |
| `GET /api/v1/analytics/overview` | Laporan audit nyata dari `reports/` | Menyajikan `validation_results`, `test_metrics`, `capacity_metrics`, `state_error_analysis`, dan `feature_contract`. |

---

## 30. Frontend & Alur Pengguna (*Frontend & User Workflow*)

Dibangun dengan **React 18 + TypeScript Strict + Tailwind CSS + Recharts + Lucide Icons** (`frontend/`, tipografi `IBM Plex Sans` & `JetBrains Mono`, 0 emoji):

1. **Checkout Risk Radar (`RiskTriageConsole.tsx` + `BrazilRiskCartogram.tsx` + `PromiseSensitivityChart.tsx`):**
   * Klik langsung ubin 27 negara bagian UF Brasil untuk mengubah `customer_state`, beralih mode warna antara **Live Model Risk** vs **Fixed-Threshold Error**, uji 4 preset skenario, geser *Promised Delivery Window* (`4–45` hari) & *Price/Freight BRL*, serta klik titik pada grafik kurva Recharts.
2. **Capacity Triage Queue (`CapacityTriageView.tsx`):**
   * Atur anggaran kapasitas review harian (**Top 1%–30%**), bandingkan jumlah pesanan terpilih terhadap *Fixed Threshold*, suntikkan pesanan dari simulator, atau unduh antrean ke berkas CSV.
3. **Drift & Audit Bench (`AuditBenchView.tsx`):**
   * Visualisasi interaktif Recharts untuk *10-Model Rolling Ladder*, *Top-K Capacity Lift*, tabel *Regional Drift Error States*, dan kontrak fitur *Allowed vs Forbidden*.

---

## 31. Struktur Repository Aktual (*Actual Repository Structure*)

```text
late-delivery-risk/
├── README.md                          # Dokumentasi utama (45 seksi, source of truth)
├── AGENTS.md                          # Aturan operasional AI coding agent
├── LICENSE                            # Lisensi MIT untuk kode repository
├── .gitignore                         # Hanya cache/node_modules/.env (models/ TIDAK di-ignore)
├── .env.example                       # Contoh konfigurasi environment
├── notebooks/
│   ├── README.md
│   └── day54_late_delivery_risk.ipynb # Notebook Kaggle 11-bagian hasil eksekusi penuh
├── models/
│   ├── README.md
│   ├── champion.joblib                # Pipeline scikit-learn champion (logistic_base)
│   └── feature_contract.json          # Kontrak fitur, urutan kelas & kebijakan capacity triage
├── reports/
│   ├── README.md
│   ├── artifact_manifest.json         # Manifest SHA-256 seluruh artefak
│   ├── capacity_metrics.csv           # Metrik Top-1%/5%/10%/20%
│   ├── champion.json
│   ├── eligibility_audit.csv
│   ├── enrichment_audit.json
│   ├── environment.json
│   ├── evaluation_protocol.json
│   ├── export_verification.json
│   ├── frozen_split.csv
│   ├── history_contract.json
│   ├── relational_audit.json
│   ├── rolling_validation.csv
│   ├── source_registry.json
│   ├── split_summary.json
│   ├── state_error_analysis.csv
│   ├── test_metrics.json
│   ├── test_per_class.json
│   ├── test_predictions.csv
│   ├── test_uncertainty.json
│   ├── v1_v2_comparison.json
│   ├── validation_importance.csv
│   ├── validation_results.{csv,json}
│   └── validation_thresholds.csv
├── assets/
│   ├── README.md
│   ├── plots/                         # 9 grafik evaluasi nyata (.png)
│   ├── examples/test_examples.csv     # 20 sampel prediksi nyata (tanpa ID mentah)
│   ├── screenshots/                   # 3 tangkapan layar aplikasi live (.png)
│   └── diagrams/.gitkeep              # Diagram arsitektur menggunakan Mermaid di Markdown
├── backend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── requirements.txt               # Versi pin kompatibel (scikit-learn==1.6.1, scipy==1.17.1)
│   ├── app/
│   │   ├── main.py
│   │   ├── api/routes/{analytics.py,health.py,risk.py}
│   │   ├── core/{config.py,logging.py}
│   │   ├── inference/{model_loader.py,states.py}
│   │   ├── schemas/risk.py
│   │   └── services/risk_service.py
│   └── tests/test_api.py              # 8 automated pytest API & leakage tests
├── frontend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── index.html, package.json, postcss.config.js, tailwind.config.js, tsconfig.json, vite.config.ts
│   ├── public/.gitkeep
│   └── src/
│       ├── App.tsx, main.tsx, vite-env.d.ts
│       ├── components/{AuditBenchView,BrazilRiskCartogram,CapacityTriageView,PromiseSensitivityChart}.tsx
│       ├── hooks/useRiskConsole.ts
│       ├── pages/RiskTriageConsole.tsx
│       ├── services/api.ts
│       ├── styles/index.css
│       └── types/risk.ts
├── docs/
│   ├── README.md
│   ├── id/                            # 11 dokumen teknis lengkap Bahasa Indonesia
│   └── en/                            # 11 dokumen teknis lengkap Bahasa Inggris (setara 1:1)
└── scripts/
    ├── README.md
    └── run_dev.ps1                    # Peluncur paralel Backend + Frontend (Windows PowerShell)
```

---

## 32. Persyaratan Hardware & Software (*Hardware / Software Requirements*)

* **Training Ulang (Kaggle / Lokal):** CPU 4 core, RAM minimal 8 GB (diuji pada Kaggle Linux CPU-only, runtime ~2 menit).
* **Inferensi & Full-Stack Lokal:** Windows 10/11 (PowerShell 5.1+ / 7+), Python `3.11+` (teruji pada Python `3.11.9` Windows dengan **`scikit-learn==1.6.1`**, `scipy==1.17.1`, `pandas==2.3.3` agar 100% kompatibel dengan pickle `champion.joblib`), Node.js `18+` & npm `9+`, serta Git.

---

## 33. Instalasi & Setup Environment (*Installation & Environment Setup — Windows PowerShell*)

```powershell
# 1. Clone repository
git clone https://github.com/MENSTRUE/late-delivery-risk.git
cd late-delivery-risk

# 2. Setup Backend Python Virtual Environment (pin scikit-learn==1.6.1 & scipy==1.17.1)
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
cd ..

# 3. Setup Frontend Node Dependencies
cd frontend
npm install
cd ..
```

---

## 34. Cara Menjalankan & Contoh Perintah (*How to Run & Example Commands*)

### A. Inferensi Python Tanpa Training Ulang
```powershell
.\backend\.venv\Scripts\python.exe -c "import json, joblib, pandas as pd; c = json.load(open('models/feature_contract.json')); m = joblib.load('models/champion.joblib'); df = pd.DataFrame([{'item_count':2,'price_total':229.9,'freight_total':36.4,'seller_count':1,'product_count':2,'promise_days':14,'purchase_hour':15,'purchase_weekday':2,'purchase_month':7,'freight_ratio':36.4/266.3,'customer_state':'RJ'}])[c['features']]; print('Risk score:', round(float(m.predict_proba(df)[0,1]), 6))"
```

### B. Menjalankan Backend + Frontend (Full-Stack Lokal)
```powershell
# Opsi 1: Otomatis via skrip (membuka 2 jendela PowerShell)
.\scripts\run_dev.ps1

# Opsi 2: Manual di 2 terminal terpisah (anti-blokir ExecutionPolicy)
# Terminal 1 (Backend :8000)
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000

# Terminal 2 (Frontend :5173 / :5174)
cd frontend
npm run dev
```
Akses konsol UI di `http://localhost:5173` (atau `http://localhost:5174` jika port `5173` sedang dipakai) dan Swagger UI di `http://localhost:8000/docs`.

### C. Contoh Request API (`PowerShell Invoke-RestMethod`)
```powershell
$body = @{
    item_count = 2; price_total = 229.9; freight_total = 36.4
    seller_count = 1; product_count = 2; promise_days = 14
    purchase_hour = 15; purchase_weekday = 2; purchase_month = 7
    customer_state = "RJ"
} | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:8000/api/v1/predict" -Method Post -ContentType "application/json" -Body $body
```

---

## 35. Pengujian End-to-End (*End-to-End Testing*)

* **Backend Automated Tests (Terverifikasi):**
  ```powershell
  cd backend
  .\.venv\Scripts\python.exe -m pytest -v
  ```
  *Hasil Terverifikasi (Python `3.11.9`, Windows):* **`8 passed, 1 warning in 3.48s`** (`test_health_endpoint`, `test_states_endpoint`, `test_predict_single_valid`, `test_predict_rejects_post_checkout_leakage`, `test_predict_rejects_invalid_state`, `test_sensitivity_endpoint`, `test_triage_sample_and_batch`, `test_analytics_overview`).
* **Frontend TypeScript & Production Build (Terverifikasi):**
  ```powershell
  cd frontend
  npm run build
  ```
  *Hasil Terverifikasi:* **`1995 modules transformed`**, menghasilkan `dist/index.html` (`0.86 kB`), `dist/assets/index-Dfp7cPuy.css` (`17.30 kB`), dan `dist/assets/index-BEePXXk9.js` (`600.68 kB`) dalam `3.65s`.
* **Pengujian Browser Live:** Terverifikasi aktif dengan status `MODEL: LOGISTIC_BASE` dan 3 tangkapan layar tersimpan di `assets/screenshots/`.

---

## 36. Reproducibility, Backup & Disaster Recovery (*Reproducibility & Experiment Lineage*)

* **Reproduksi Eksperimen Penuh:** Pasang dataset Kaggle [loliwibu/day-54-dataset](https://www.kaggle.com/datasets/loliwibu/day-54-dataset), jalankan `notebooks/day54_late_delivery_risk.ipynb` pada CPU (`SEED = 42`), dan cocokkan hasil terhadap `reports/artifact_manifest.json` dan `reports/split_summary.json`.
* **Backup & Pemulihan Bencana (*Disaster Recovery*):** Panduan lengkap verifikasi SHA-256 lokal dan prosedur pemulihan 3 skenario (kerusakan perangkat, kerusakan `.joblib`, atau ketidaksediaan snapshot Kaggle) tersedia pada [Reproducibility & Disaster Recovery (ID)](docs/id/reproducibility.md) dan [Reproducibility & Recovery (EN)](docs/en/reproducibility.md).

---

## 37. Kesiapan & Panduan Deployment (*Deployment Readiness & Guidance*)

Status saat ini: **Research Prototype / Local Full-Stack Demo (Belum Production-Ready)**. Sebelum produksi, wajib menambahkan autentikasi API, rate limiting, container Docker dengan versi pin `scikit-learn==1.6.1` & `scipy==1.17.1`, pemantauan prevalensi & *lift@k* mingguan per negara bagian, serta jadwal retraining bergulir. Lihat [Panduan Deployment (ID)](docs/id/deployment.md).

---

## 38. Keamanan, Privasi & Penanganan Data (*Security, Privacy & Data Handling*)

* **Privasi & Anonimisasi:** Seluruh ID mentah (`order_id`, `customer_id`, `customer_unique_id`, `seller_id`, `product_id`) dibuang dari fitur model dan dihapus dari `assets/examples/test_examples.csv`.
* **Keamanan Serialisasi (`.joblib` / Pickle):** `joblib.load()` menggunakan `pickle`; muat `models/champion.joblib` hanya dari direktori tepercaya yang telah dicocokkan SHA-256-nya dengan `reports/artifact_manifest.json`.
* **Validasi Input Ketat:** Skema Pydantic melarang field ekstra (`extra="forbid"`) dan membatasi `customer_state` pada 27 kode UF Brasil yang sah.

---

## 39. Keterbatasan yang Diketahui (*Known Limitations*)

1. **Evaluasi Temporal Digunakan Ulang (*Not Blind*):** Periode evaluasi (`2018-05-30` s.d. `2018-08-29`) sudah diamati pada iterasi baseline sebelumnya sehingga tidak diklaim sebagai *blind holdout* segar.
2. **Bias Seleksi Pesanan Terkirim (*Survivorship Bias*):** Model dilatih bersyarat pada `96.470` pesanan `delivered` dan tidak memodelkan pembatalan atau kehilangan paket.
3. **Pergeseran Prevalensi & Ketimpangan Regional:** Penurunan prevalensi (`9,22% -> 3,57%`) menyebabkan ambang tetap `0.0493` menghasilkan galat tinggi di negara bagian seperti `BA` (`86,1%`), `SC` (`80,0%`), dan `RJ` (`76,5%`).
4. **Skor Belum Terkalibrasi:** Output model harus diperlakukan sebagai skor peringkat risiko untuk antrean kapasitas Top-K, bukan probabilitas terkalibrasi.
5. **Kolom Skor di `test_examples.csv`:** Berkas contoh `assets/examples/test_examples.csv` belum menyimpan kolom probabilitas referensi sehingga `cohort_percentile` pada `/api/v1/predict` mengembalikan `null` (`n/a` di kartu UI) hingga skor referensi ditambahkan.

---

## 40. Batas Klaim (*Claim Boundaries*)

* **Terverifikasi:** Audit relasional 9 tabel Olist, fitur historis kausal *point-in-time*, *outcome-maturity embargo* (`5.933` dibuang), seleksi rolling 3-fold (`logistic_base` Mean AP Lift `1.7671`), metrik *capacity triage* (`Top-1% 4.75x`, `Top-5% 2.58x`), reload parity `EXPORT PASS`, `8/8 pytest`, build frontend, dan 3 screenshot live.
* **TIDAK Diklaim:** Keunggulan *blind test* baru, probabilitas terkalibrasi, ekspor ONNX, efek kausal intervensi, generalisasi di luar e-commerce Brasil 2016–2018, atau kesiapan produksi SLA.

---

## 41. Roadmap & Prioritas Perbaikan (*Roadmap & Improvement Priorities*)

| Prioritas | Deliverable | Kriteria Penerimaan (*Acceptance Criteria*) |
| :--- | :--- | :--- |
| **P0** | Tambahkan kolom skor referensi ke `reports/test_predictions.csv` / `assets/examples/test_examples.csv` | Endpoint `/health` menampilkan `reference_cohort_size > 0` dan UI menampilkan persentil kohort (`Pxx`) secara otomatis. |
| **P1** | Kalibrasi *isotonic / Platt* per wilayah & ambang adaptif berbasis kuantil bergulir | Penurunan FPR di negara bagian ber-error tinggi (`BA`, `SC`, `RJ`) tanpa mengorbankan *Recall@5%*. |
| **P2** | Audit klasterisasi penjual/pelanggan berulang (*repeated entity clustering*) | Laporan sensitivitas metrik terhadap pengelompokan `seller_id` dan `customer_unique_id`. |
| **P3** | Kontainer Docker + CI GitHub Actions (`pytest` + `npm run build` + Playwright E2E) | Pipeline otomatis lulus pada setiap commit/PR. |

---

## 42. Troubleshooting

* **`AttributeError: Can't get attribute '_RemainderColsList'` saat memuat `champion.joblib`:** Gunakan `scikit-learn==1.6.1` (sesuai versi pelatihan di Kaggle), bukan `1.9.x`.
* **`ImportError: DLL load failed while importing _ufuncs` pada Windows:** Gunakan `scipy==1.17.1` yang sudah teruji stabil di Windows (lihat `backend/requirements.txt`).
* **Frontend di `localhost:5174` menampilkan `API OFFLINE` / `Failed to fetch`:** Pastikan `CORS_ORIGINS` di `backend/app/core/config.py` mencakup `http://localhost:5174` dan backend berjalan di port `8000` dengan `.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000`.
* **Port `8000` masih dipakai proyek sebelumnya (misal Day 53):** Hentikan proses lama (`Get-Process python, uvicorn | Stop-Process -Force`) sebelum menjalankan `.\scripts\run_dev.ps1`.

Panduan diagnostik lengkap tersedia di [Troubleshooting (ID)](docs/id/troubleshooting.md) dan [Troubleshooting (EN)](docs/en/troubleshooting.md).

---

## 43. FAQ

* **Mengapa `logistic_base` mengalahkan CatBoost, LightGBM, dan XGBoost pada validasi bergulir?** Lipatan validasi mengalami pergeseran prevalensi tajam (`9,22%`); model tree kompleks dan agregat historis *online* mengalami *overfit* terhadap pola periode awal, sedangkan regresi logistik terregularisasi pada fitur inti checkout tergeneralisasi paling stabil lintas lipatan.
* **Mengapa operasi disarankan memakai Top-K Capacity Queue dibanding ambang tetap `0.0493`?** Karena saat *base rate* turun dari `9,22%` ke `3,57%`, ambang tetap membanjiri tim dengan `43%` pesanan terflag (`6,50%` presisi), sedangkan Top-5% tetap terukur sesuai kapasitas harian tim dengan presisi `9,22%` (`2,58x` lift).
* **Apakah perlu training ulang untuk menjalankan aplikasi?** Tidak. `models/champion.joblib` sudah tersedia di repository dan siap dipakai langsung oleh FastAPI.

---

## 44. Lisensi & Atribusi Pihak Ketiga (*License & Third-Party Attribution*)

* **Kode Repository:** [MIT License](LICENSE) — Copyright (c) 2026 Wafa Bila Syaefurokhman.
* **Dataset:** Olist Brazilian E-Commerce Public Dataset (`CC BY-NC-SA 4.0` per halaman sumber; konfirmasi hak penggunaan sebelum pemakaian komersial).
* **Pustaka Pihak Ketiga:** scikit-learn (BSD-3-Clause), CatBoost (Apache-2.0), LightGBM (MIT), XGBoost (Apache-2.0), FastAPI (MIT), React (MIT), Tailwind CSS (MIT), Recharts (MIT), Lucide Icons (ISC).

---

## 45. Referensi & Dokumentasi Tambahan (*References & Additional Documentation*)

### Referensi Utama
1. Olist & André Sionek — [Brazilian E-Commerce Public Dataset (Kaggle)](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce).
2. Working Kaggle Snapshot — [loliwibu/day-54-dataset](https://www.kaggle.com/datasets/loliwibu/day-54-dataset).
3. Pedregosa et al. (2011) — *Scikit-learn: Machine Learning in Python*, JMLR.
4. Saito & Rehmsmeier (2015) — *The Precision-Recall Plot Is More Informative than the ROC Plot When Evaluating Binary Classifiers on Imbalanced Datasets*, PLOS ONE.

### Indeks Dokumentasi Bilingual Lengkap
* **Bahasa Indonesia (`docs/id/`):** [Ringkasan](docs/id/README.md) · [Dataset & Provenance](docs/id/dataset_provenance.md) · [Metodologi](docs/id/methodology.md) · [Eksperimen](docs/id/experiments.md) · [Model Card](docs/id/model_card.md) · [Evaluasi](docs/id/evaluation.md) · [Arsitektur](docs/id/architecture.md) · [Reproducibility & Recovery](docs/id/reproducibility.md) · [Deployment](docs/id/deployment.md) · [Keterbatasan](docs/id/limitations.md) · [Troubleshooting](docs/id/troubleshooting.md)
* **English (`docs/en/`):** [Overview](docs/en/README.md) · [Dataset & Provenance](docs/en/dataset_provenance.md) · [Methodology](docs/en/methodology.md) · [Experiments](docs/en/experiments.md) · [Model Card](docs/en/model_card.md) · [Evaluation](docs/en/evaluation.md) · [Architecture](docs/en/architecture.md) · [Reproducibility & Recovery](docs/en/reproducibility.md) · [Deployment](docs/en/deployment.md) · [Limitations](docs/en/limitations.md) · [Troubleshooting](docs/en/troubleshooting.md)
* **Dokumentasi Komponen:** [notebooks](notebooks/README.md) · [models](models/README.md) · [reports](reports/README.md) · [assets](assets/README.md) · [backend](backend/README.md) · [frontend](frontend/README.md) · [scripts](scripts/README.md) · [docs](docs/README.md)
