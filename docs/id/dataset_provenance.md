# Dataset Provenance & Dataset Card — LateDelivery Risk

Dokumen ini berfungsi sebagai **Dataset Card** dan catatan asal-usul penuh untuk seluruh 9 tabel relasional yang digunakan pada proyek Day 54 — LateDelivery Risk.

## 1. Identitas, Versi & Tautan Resmi Dataset

| Field | Detail |
| :--- | :--- |
| **Nama Dataset Hulu** | Brazilian E-Commerce Public Dataset by Olist |
| **URL Sumber Resmi (Upstream)** | https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce |
| **Working Kaggle Snapshot** | https://www.kaggle.com/datasets/loliwibu/day-54-dataset |
| **Cakupan Temporal** | Pesanan e-commerce Brasil dari `2016-09-15` hingga `2018-08-29` |
| **Lisensi** | `CC BY-NC-SA 4.0` per daftar sumber dataset (konfirmasi ketentuan snapshot sebelum redistribusi komersial) |
| **Lokasi Penyimpanan** | Di-mount di Kaggle pada `/kaggle/input/datasets/loliwibu/day-54-dataset`. **Tidak disimpan di GitHub** (aturan FIXED STANDARD: tanpa folder `datasets/`). |

## 2. Inventaris Lengkap 9 Tabel Relasional Olist

| Berkas CSV | Baris | Kunci Utama | Penggunaan dalam Pipeline |
| :--- | ---: | :--- | :--- |
| `olist_orders_dataset.csv` | 99.441 | `order_id` | Status pesanan, stempel waktu checkout, dan tanggal janji vs pengiriman aktual |
| `olist_order_items_dataset.csv` | 112.650 | `(order_id, order_item_id)` | Agregasi `item_count`, `price_total`, `freight_total`, `seller_count`, `product_count` |
| `olist_customers_dataset.csv` | 99.441 | `customer_id` | Kode negara bagian pelanggan `customer_state` & prefiks kode pos |
| `olist_products_dataset.csv` | 32.951 | `product_id` | Berat, dimensi volume, dan kategori produk untuk kandidat fitur `static` |
| `olist_sellers_dataset.csv` | 3.095 | `seller_id` | Negara bagian penjual & kode pos untuk kandidat fitur `static` & `online` |
| `olist_geolocation_dataset.csv` | 1.000.163 | `geolocation_zip_code_prefix` | Centroid latitude/longitude per kode pos untuk menghitung jarak Haversine |
| `product_category_name_translation.csv` | 71 | `product_category_name` | Translasi nama kategori Portugis ke Inggris |
| `olist_order_payments_dataset.csv` | 103.886 | `(order_id, payment_sequential)` | Diaudit; **dikecualikan dari model** untuk mencegah *post-checkout leakage* |
| `olist_order_reviews_dataset.csv` | 99.224 | `review_id` | Diaudit; **dikecualikan dari model** karena dibuat pasca-pengiriman |

*Checksum SHA-256 ke-9 file tercatat pada `reports/source_registry.json`.*

## 3. Audit Kelayakan & Sebaran Kelas

- Dari `99.441` pesanan mentah, `2.963` pesanan berstatus non-delivered (`shipped 1.107`, `canceled 625`, `unavailable 609`, `invoiced 314`, `processing 301`, `created 5`, `approved 2`) dikeluarkan, serta `8` pesanan dengan stempel waktu hilang dibuang.
- Hasil akhir kohort eligible: **`96.470` pesanan terkirim** (`89.936` on-time, `6.534` late; prevalensi **`6,77%`**).

![Profil Bulanan Pesanan Eligible](../../assets/plots/training_monthly_profile.png)

## 4. Cara Memperoleh Kembali Dataset

1. **Via Kaggle Snapshot Eksperimen:**
   - Unduh dari https://www.kaggle.com/datasets/loliwibu/day-54-dataset, atau lewat Windows PowerShell:
     ```powershell
     curl.exe -L -o day54_dataset.zip "https://www.kaggle.com/api/v1/datasets/download/loliwibu/day-54-dataset"
     tar.exe -xf day54_dataset.zip -C "D:\datasets\day54"
     ```
2. **Via Sumber Resmi Olist:**
   - Unduh langsung dari https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce dan cocokkan SHA-256 setiap berkas CSV terhadap `reports/source_registry.json`.
