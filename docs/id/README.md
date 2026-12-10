# LateDelivery Risk — Hari 54 V2 (FINAL)
Sumber: https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce  
Snapshot kerja: https://www.kaggle.com/datasets/loliwibu/day-54-dataset  
Lisensi tercantum: CC BY-NC-SA 4.0; verifikasi snapshot dan hak penggunaan.

## Ruang Lingkup & Pelajaran Produk (Verify)
Risiko saat pemesanan bahwa pengiriman melewati tanggal janji, bersyarat pesanan telah terkirim. Ketersediaan fitur janji dan item saat checkout diasumsikan. Bukan sistem kausal atau produksi.  
**Pelajaran Produk (Verify):** Saat terjadi pergeseran prevalensi tajam (validasi `9.22%` -> test `3.57%`), ambang F1 statis menghasilkan recall tinggi (`78.5%`) namun presisi rendah (`6.5%`). Tinjauan operasional sebaiknya memakai **peringkat berbasis kapasitas (top-k)** alih-alih ambang probabilitas tetap.

## Metode & Hasil Utama
Fitur geografis/produk, agregat histori point-in-time, agregasi per pesanan, pemeriksaan keunikan kunci, split kronologis dengan embargo ketersediaan outcome, dan preprocessing train-only bebas warning (`set_output(transform='pandas')`). Champion dipilih dari rerata AP lift validasi bergulir; threshold dari F1 validasi.
- **Champion:** `logistic_base` | **Threshold F1 Validasi:** `0.0493`
- **Test Eksploratif Digunakan Ulang (`n=18,873`, bukan blind):** AP=`0.0754` (95% CI `[0.0632, 0.0877]`), ROC-AUC=`0.7173`, F1=`0.1200`, Brier=`0.0343`
- **Triage Kapasitas Utama (Top 5% — `944` pesanan):** Precision@5%=`9.22%`, Recall@5%=`12.93%`, Lift@5%=`2.58x`
- **Triage Kapasitas Utama (Top 10% — `1888` pesanan):** Precision@10%=`6.67%`, Recall@10%=`18.72%`, Lift@10%=`1.87x`

## Batasan
Seleksi pesanan selesai, domain historis Brasil, tanpa validasi eksternal, tanpa fitting kalibrasi probabilitas, belum audit dependensi pelanggan/penjual menyeluruh. Bootstrap klaster hari bersifat pendekatan. Histori online memerlukan penyimpanan event point-in-time; ketersediaan metadata belum diverifikasi. Skor bukan probabilitas terkalibrasi. Test V1 sudah pernah dilihat.

## Reproduksi
Pasang snapshot, jalankan notebook berurutan pada CPU. Lihat `reports/environment.json`, `reports/source_registry.json`, `reports/frozen_split.csv`, `reports/champion.json`, `reports/capacity_metrics.csv`, dan `reports/test_metrics.json`. Muat hanya `models/champion.joblib` tepercaya dengan versi sesuai; urutan fitur di `models/feature_contract.json`.
