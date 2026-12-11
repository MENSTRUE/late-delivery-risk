# Keterbatasan & Batas Klaim — LateDelivery Risk

## 1. Keterbatasan Penelitian & Domain

1. **Periode Evaluasi Digunakan Ulang (*Not Blind*):** Periode `2018-05-30` s.d. `2018-08-29` sudah pernah dilihat pada iterasi baseline sebelumnya (`reports/evaluation_protocol.json`), sehingga metrik evaluasi tidak diklaim sebagai *blind holdout* segar.
2. **Bias Seleksi Pesanan Terkirim (*Survivorship Bias*):** Model dilatih hanya pada `96.470` pesanan `delivered`; pesanan yang dibatalkan atau hilang dikecualikan.
3. **Pergeseran Prevalensi Tajam (`9,22% -> 3,57%`):** Gangguan logistik Brasil awal 2018 membuat prevalensi validasi `2,58x` lebih tinggi dari periode evaluasi, sehingga ambang tetap `0.0493` memicu `7.596` false positive.
4. **Ketimpangan Galat Antar Negara Bagian:** Pada ambang tetap, galat melonjak di negara bagian tujuan jarak jauh (`BA 86,1%`, `SC 80,0%`, `ES 79,0%`, `RJ 76,5%`) dibanding `MG` (`4,6%`) atau `SP` (`29,0%`).
5. **Skor Uncalibrated & Domain Historis:** Output model adalah skor peringkat risiko untuk *capacity top-k triage*, bukan probabilitas terkalibrasi, serta terbatas pada e-commerce Brasil 2016–2018 tanpa audit klasterisasi entitas berulang.

## 2. Keterbatasan Aplikasi Saat Ini

- **Persentil Kohort (`cohort_percentile`):** Berkas contoh `assets/examples/test_examples.csv` belum menyimpan kolom probabilitas referensi sehingga `reference_cohort_size` bernilai `0` dan kartu UI menampilkan `n/a` untuk persentil kohort.
- **Automated Browser E2E:** Belum ada skrip uji browser otomatis (Playwright/Vitest), meskipun 3 tangkapan layar aplikasi live telah diarsipkan di `assets/screenshots/`.

## 3. Ringkasan Batas Klaim (*Claim Boundaries*)

| Kategori | Yang Diklaim (Terverifikasi) | Yang TIDAK Diklaim |
| :--- | :--- | :--- |
| **Data** | Audit 9 tabel Olist (`96.470` eligible), *merge_asof* kausal, embargo `5.933` pesanan | Prediksi pembatalan pesanan atau data di luar Brasil 2016–2018 |
| **Model** | `logistic_base` unggul di rolling 3-fold (`1.7671` AP lift), `Top-5% Lift 2.58x`, `EXPORT PASS` | Keunggulan *blind test* baru, kalibrasi probabilitas ketat, atau ekspor ONNX |
| **Aplikasi** | Backend FastAPI (`8/8 pytest`), frontend React + Recharts (`vite build`), 3 screenshot live | Kesiapan produksi SLA atau autentikasi publik |
