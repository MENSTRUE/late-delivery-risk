# AGENTS.md — Operational Engineering Rules (LateDelivery Risk, Day 54/100)

Panduan operasional baku bagi setiap AI coding agent dan contributor yang bekerja pada `https://github.com/MENSTRUE/late-delivery-risk.git`.

---

## 1. Project Context & Objectives
- **Proyek:** LateDelivery Risk (Day 54 dari portofolio *100 Days of Projects*).
- **Tujuan:** Penilaian risiko keterlambatan pengiriman e-commerce tepat saat checkout (`order_purchase_timestamp`), bersyarat pada pesanan terkirim, dengan audit relasional 9 tabel Olist, fitur kausal *point-in-time*, *outcome-maturity embargo*, validasi temporal bergulir, dan antrean triase berbasis kapasitas harian (Top-K).

## 2. Source-of-Truth Priority
1. **Bukti Eksperimen Nyata:** `reports/` (`relational_audit.json`, `eligibility_audit.csv`, `split_summary.json`, `evaluation_protocol.json`, `rolling_validation.csv`, `validation_results.csv`, `champion.json`, `test_metrics.json`, `capacity_metrics.csv`, `state_error_analysis.csv`, `test_uncertainty.json`, `export_verification.json`, `artifact_manifest.json`) dan `notebooks/day54_late_delivery_risk.ipynb`.
2. **Kontrak Model & Preprocessing:** `models/champion.joblib` dan `models/feature_contract.json`.
3. **Implementasi Aplikasi Aktual:** `backend/app/`, `backend/tests/test_api.py`, `frontend/src/`.
4. **Dokumentasi:** `README.md`, `docs/id/*.md`, `docs/en/*.md`, dan README komponen.

## 3. Existing Repository Structure (FIXED STANDARD)
```text
late-delivery-risk/
├── README.md, AGENTS.md, LICENSE, .gitignore, .env.example
├── notebooks/
├── models/
├── reports/
├── assets/{plots,examples,screenshots,diagrams}/
├── backend/{app/{api/routes,core,inference,schemas,services},tests}/
├── frontend/{public,src/{components,pages,hooks,services,types,styles}}/
├── docs/{id,en}/
└── scripts/
```

## 4. Filesystem Invariants
- **DILARANG** menghapus atau mengganti nama folder utama (`notebooks/`, `models/`, `reports/`, `assets/`, `backend/`, `frontend/`, `docs/`, `scripts/`).
- **DILARANG** membuat folder `datasets/` atau folder `src/` di root.
- **DILARANG** menambahkan `models/` atau checkpoint (`.joblib`, `.cbm`, `.pt`, `.onnx`) ke `.gitignore`. Gunakan Git LFS bila ada berkas tunggal >95 MB.
- Hapus `.gitkeep` setelah folder terisi; jangan buat berkas kode kosong demi tampilan struktur.

## 5. Before–Now–Next
- **Before:** 9 tabel CSV mentah Olist tanpa audit relasional, rawan *post-checkout leakage* dan *false alarm* akibat *prevalence drift*.
- **Now:** Phase 0–3 selesai dan terverifikasi (`EXPORT PASS`, `8/8 pytest`, `vite build` sukses, 3 screenshot live terarsip di `assets/screenshots/`).
- **Next:** Tambahkan kolom skor referensi ke `assets/examples/test_examples.csv` agar persentil kohort aktif otomatis, tambahkan kalibrasi per wilayah, dan siapkan Docker + GitHub Actions CI.

## 6. Dataset Handling & Provenance
- Jangan pernah mengunggah 9 file CSV mentah Olist ke GitHub.
- Selalu rujuk sumber resmi (`https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce`), working snapshot (`https://www.kaggle.com/datasets/loliwibu/day-54-dataset`), dan lisensi `CC BY-NC-SA 4.0`.

## 7. Model & Checkpoint Integrity
- Jangan melakukan training ulang tanpa alasan teknis yang jelas dan terdokumentasi.
- Seluruh inferensi backend wajib memuat `models/champion.joblib` dan menyelaraskan urutan kolom terhadap `models/feature_contract.json` (`11` fitur).
- Pertahankan pin versi **`scikit-learn==1.6.1`** dan **`scipy==1.17.1`** pada `backend/requirements.txt` untuk mencegah `AttributeError: _RemainderColsList` maupun `ImportError: DLL load failed` di Windows.
- Jangan mengklaim ekspor ONNX karena tidak dicoba pada proyek ini.

## 8. Experiment Reproducibility
- Pertahankan `SEED = 42`, pemisahan kronologis `70% / 15% / 15%`, dan *outcome-maturity embargo* (`5.933` pesanan dibuang).
- Setiap eksekusi ulang wajib memverifikasi `reports/artifact_manifest.json`.

## 9. Leakage Prevention
- Kolom pasca-checkout (`order_status`, `order_approved_at`, `order_delivered_carrier_date`, `order_delivered_customer_date`, `shipping_limit_date`, `review_score`, `payment_value`, serta ID mentah) tidak boleh masuk fitur, harus ditolak API (`ConfigDict(extra="forbid")`, HTTP `422`), dan tetap teruji di `backend/tests/test_api.py`.

## 10. Scientific Integrity
- Bedakan secara tegas: *implemented vs planned*, *verified vs assumed*, *rolling validation vs reused exploratory temporal evaluation* (jangan pernah menyebut periode evaluasi akhir sebagai *blind test* baru), *uncalibrated risk ranking score vs calibrated probability*, dan *research prototype vs production-ready*.

## 11. Backend & Frontend Coding Standards
- **Backend:** Modular FastAPI di `backend/app/`, Pydantic v2 strict, panggil `.\.venv\Scripts\python.exe -m uvicorn` langsung tanpa `Activate.ps1`.
- **Frontend:** React 18 + TypeScript strict (`vite-env.d.ts` wajib ada) + Tailwind CSS + Recharts, **ZERO EMOJI** di seluruh kode UI, label, dan dokumentasi. Semua skor berasal dari panggilan nyata ke `src/services/api.ts`.

## 12. API Contracts & Documentation Synchronization
- Perubahan pada `backend/app/schemas/risk.py` wajib disinkronkan bersamaan dengan `frontend/src/types/risk.ts`, `backend/tests/test_api.py`, `backend/README.md`, dan `docs/{id,en}/architecture.md`.
- `docs/id/` dan `docs/en/` wajib memiliki jumlah file, topik, metrik, dan kedalaman yang **setara 1:1**.

## 13. Testing, Definition of Done & Git Hygiene
- Backend wajib lulus `.\.venv\Scripts\python.exe -m pytest -v` (`8 passed`).
- Frontend wajib lulus `npm run build` (`tsc -b && vite build`).
- Gunakan Conventional Commits (`feat(day-54): ...`, `docs(day-54): ...`, `fix(day-54): ...`).
- Dilarang memalsukan metrik/grafik/screenshot, meng-ignore `models/`, atau mengubah struktur FIXED STANDARD.
