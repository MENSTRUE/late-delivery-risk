# Documentation Index — LateDelivery Risk (Bilingual)

Pusat navigasi dokumentasi teknis proyek **LateDelivery Risk (Day 54/100)**. Seluruh dokumen tersedia dalam dua bahasa dengan cakupan dan kedalaman **setara 1:1** antara Bahasa Indonesia (`docs/id/`) dan Bahasa Inggris (`docs/en/`).

## Hierarki Source of Truth

1. **Bukti Eksperimen:** `reports/` dan `notebooks/day54_late_delivery_risk.ipynb`
2. **Kontrak Model & Fitur:** `models/champion.joblib` dan `models/feature_contract.json`
3. **Implementasi Aplikasi:** `backend/app/`, `backend/tests/test_api.py`, `frontend/src/`
4. **Ringkasan Utama & Aturan Agent:** [README.md](../README.md) dan [AGENTS.md](../AGENTS.md)

## Indeks Dokumen Bilingual

| Topik | Bahasa Indonesia (`docs/id/`) | English (`docs/en/`) | Cakupan Utama |
| :--- | :--- | :--- | :--- |
| **Ringkasan** | [README.md](id/README.md) | [README.md](en/README.md) | Ringkasan riset, status fase, navigasi |
| **Dataset & Provenance** | [dataset_provenance.md](id/dataset_provenance.md) | [dataset_provenance.md](en/dataset_provenance.md) | Dataset Card Olist 9 tabel, lisensi `CC BY-NC-SA 4.0`, audit kelayakan, cara unduh ulang |
| **Metodologi** | [methodology.md](id/methodology.md) | [methodology.md](en/methodology.md) | Fitur checkout, pengayaan statis, histori kausal `merge_asof`, *outcome-maturity embargo* |
| **Eksperimen** | [experiments.md](id/experiments.md) | [experiments.md](en/experiments.md) | Rolling 3-fold validation 10 kandidat, seleksi `logistic_base` (`1.7671` AP lift), sapuan ambang |
| **Model Card** | [model_card.md](id/model_card.md) | [model_card.md](en/model_card.md) | Intended use, kontrak 11 fitur, performa, bias regional, keamanan pickle, batas klaim |
| **Evaluasi** | [evaluation.md](id/evaluation.md) | [evaluation.md](en/evaluation.md) | Reused exploratory temporal evaluation, confusion matrix, Top-K capacity triage, 95% bootstrap CI |
| **Arsitektur** | [architecture.md](id/architecture.md) | [architecture.md](en/architecture.md) | Diagram Mermaid, modul FastAPI, modul React + Recharts, kontrak API |
| **Reproducibility & Recovery** | [reproducibility.md](id/reproducibility.md) | [reproducibility.md](en/reproducibility.md) | Pin versi `scikit-learn==1.6.1`, checksum SHA-256, backup, dan *disaster recovery playbook* |
| **Deployment** | [deployment.md](id/deployment.md) | [deployment.md](en/deployment.md) | Konfigurasi `.env`, CORS port `5173/5174`, kesiapan produksi, checklist operasional |
| **Keterbatasan** | [limitations.md](id/limitations.md) | [limitations.md](en/limitations.md) | *Prevalence drift*, ketimpangan error negara bagian, *survivorship bias*, prioritas roadmap |
| **Troubleshooting** | [troubleshooting.md](id/troubleshooting.md) | [troubleshooting.md](en/troubleshooting.md) | Solusi `_RemainderColsList`, DLL `_ufuncs`, CORS port `5174`, dan bentrok port `8000` |
