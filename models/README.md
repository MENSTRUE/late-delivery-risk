# Models — LateDelivery Risk

Folder ini adalah *model registry* lokal yang menyimpan bundel model champion terlatih dan kontrak fitur dari eksekusi Kaggle Day 54. Sesuai kebijakan repository, folder `models/` **tidak pernah di-ignore oleh Git**.

## 1. Inventaris Artefak Model

| Berkas | Arsitektur / Format | Peran | Status Verifikasi |
| :--- | :--- | :--- | :--- |
| `champion.joblib` | `sklearn.pipeline.Pipeline` (`ColumnTransformer` + `LogisticRegression`, `logistic_base`) | Model utama yang dimuat FastAPI backend | Terverifikasi (`EXPORT PASS`, 64 baris, `0.1041 ms/baris`) |
| `feature_contract.json` | JSON kontrak skema | Menetapkan 11 fitur input, urutan kelas `[0, 1]`, pengungkapan skor *uncalibrated*, dan kebijakan *capacity triage* | Terverifikasi (`11` fitur cocok dengan `feature_names_in_`) |

## 2. Kontrak Input, Preprocessing & Output

- **Input Wajib (11 kolom, urutan tetap):**
  1. `item_count` (int `>= 1`)
  2. `price_total` (float `> 0`, BRL)
  3. `freight_total` (float `>= 0`, BRL)
  4. `seller_count` (int `>= 1`)
  5. `product_count` (int `>= 1`)
  6. `promise_days` (int `1..120`)
  7. `purchase_hour` (int `0..23`)
  8. `purchase_weekday` (int `0..6`, `0=Senin`)
  9. `purchase_month` (int `1..12`)
  10. `freight_ratio` (float, $\frac{\text{freight\_total}}{\text{price\_total} + \text{freight\_total}}$)
  11. `customer_state` (string 2-huruf kode UF Brasil, misal `"SP"`, `"RJ"`, `"BA"`)
- **Preprocessing Internal (`ColumnTransformer`):**
  - Numerik (10 kolom): `SimpleImputer(strategy='median')` -> `StandardScaler()`.
  - Kategorikal (`customer_state`): `SimpleImputer(strategy='most_frequent')` -> `OneHotEncoder(handle_unknown='ignore', sparse_output=False)`.
- **Output:** `predict_proba(df)[:, 1]` menghasilkan skor peringkat risiko kontinu dalam rentang `[0.0, 1.0]` untuk kelas `1` (`late`).

## 3. Resep Inferensi Tanpa Training Ulang

```powershell
# Jalankan dari root repository: PS D:\porto\100 day\day 54>
.\backend\.venv\Scripts\python.exe -c "import json, joblib, pandas as pd; c = json.load(open('models/feature_contract.json')); m = joblib.load('models/champion.joblib'); df = pd.DataFrame([{'item_count':2,'price_total':229.9,'freight_total':36.4,'seller_count':1,'product_count':2,'promise_days':14,'purchase_hour':15,'purchase_weekday':2,'purchase_month':7,'freight_ratio':36.4/266.3,'customer_state':'RJ'}])[c['features']]; print('Risk score:', round(float(m.predict_proba(df)[0,1]), 6))"
```

## 4. Checksum, Kompatibilitas Versi & Keamanan

- **Kompatibilitas Versi:** `champion.joblib` diserialisasi dengan `scikit-learn==1.6.1`. Backend lokal diuji menggunakan **`scikit-learn==1.6.1`**, `scipy==1.17.1`, `pandas==2.3.3`, dan `joblib==1.6.0` (`8/8 pytest` lulus). Hindari `scikit-learn>=1.9` karena atribut internal `_RemainderColsList` sudah dihapus.
- **Verifikasi Checksum SHA-256:** Hash SHA-256 tercatat di `reports/artifact_manifest.json`. Verifikasi lokal:
  ```powershell
  Get-FileHash models\champion.joblib, models\feature_contract.json -Algorithm SHA256
  ```
- **Keamanan:** `champion.joblib` memakai Python `pickle`; muat hanya dari direktori tepercaya yang telah terverifikasi hash-nya. Ekspor ONNX **tidak dilakukan dan tidak diklaim**.
- **Model Card Lengkap:** Lihat [Model Card (ID)](../docs/id/model_card.md) dan [Model Card (EN)](../docs/en/model_card.md).
