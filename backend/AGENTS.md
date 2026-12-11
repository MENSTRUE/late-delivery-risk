# backend/AGENTS.md — LateDelivery Risk Inference API Rules

Melengkapi [Root AGENTS.md](../AGENTS.md) khusus untuk layanan FastAPI pada `backend/`.

- **Status:** Terimplementasi & Terverifikasi (`8/8 pytest` lulus pada Python `3.11.9` Windows dengan `scikit-learn==1.6.1` dan `scipy==1.17.1`).
- **Source of Truth Inferensi:** `app/inference/model_loader.py` memuat `models/champion.joblib` dan menyelaraskan urutan kolom terhadap `models/feature_contract.json` (`11` fitur).
- **Kontrak Anti-Leakage:** Semua request schema (`CheckoutOrderRequest`, `TriageBatchRequest`) wajib memakai `ConfigDict(extra="forbid")` untuk menolak field pasca-checkout dengan HTTP `422`. Validasi 27 kode UF Brasil (`VALID_UF_CODES`) wajib dipertahankan.
- **Pin Dependensi Windows:** Jangan menaikkan `scikit-learn` ke `1.9.x` (memicu `AttributeError: _RemainderColsList`) atau menurunkan `scipy` ke `1.15.x` (memicu `DLL load failed` pada `_ufuncs` di Windows).
- **Gerbang Pengujian:** Setiap perubahan kode wajib lulus `.\.venv\Scripts\python.exe -m pytest -v` di `backend/`.
