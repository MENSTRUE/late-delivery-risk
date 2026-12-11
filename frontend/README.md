# Frontend — LateDelivery Risk Triage Console

**Status:** Terimplementasi & Terverifikasi (`Phase 3` — React `18.3.1` + TypeScript `5.6.3` + Tailwind CSS `3.4.15` + Recharts `2.13.3` + Lucide React `0.460.0`). Build produksi sukses (`3.65s`, `1995 modules transformed`) dan terverifikasi live di `http://localhost:5174` dengan 3 tangkapan layar terarsip di `assets/screenshots/`.

## 1. Arsitektur UI & Modul (`frontend/src/`)

| Berkas | Tanggung Jawab |
| :--- | :--- |
| `pages/RiskTriageConsole.tsx` | Layout utama 3-tab (*Checkout Risk Radar*, *Capacity Triage Queue*, *Drift & Audit Bench*), indikator status koneksi `MODEL: LOGISTIC_BASE`, 4 preset skenario, kontrol checkout, dan disclosure skor uncalibrated. |
| `components/BrazilRiskCartogram.tsx` | Peta kartogram ubin SVG 27 negara bagian UF Brasil klik-langsung dengan toggle mode **Live Model Risk** vs **Fixed-Threshold Error**. |
| `components/PromiseSensitivityChart.tsx` | Grafik area Recharts interaktif yang menyapu `promise_days` (`4..44` hari) via `/api/v1/predict/sensitivity`; klik titik pada grafik untuk menggeser jendela janji pengiriman. |
| `components/CapacityTriageView.tsx` | Simulasi anggaran kapasitas harian (**Top 1%–30%**), grafik batang distribusi risiko Recharts, perbandingan pengurangan alarm terhadap *Fixed Validation Threshold*, suntik order dari simulator, dan ekspor CSV. |
| `components/AuditBenchView.tsx` | Dashboard audit dari `reports/` menampilkan pengungkapan *reused exploratory test*, KPI strip, *10-Model Rolling Validation Ladder*, *Top-K Capacity Lift Chart*, tabel *Regional Drift Error States*, dan kontrak fitur. |
| `hooks/useRiskConsole.ts` | Bootstrap paralel (`/health`, `/states`, `/analytics/overview`, `/triage/sample`), debounced live scoring (`130 ms`), dan manajemen antrean kapasitas. |
| `services/api.ts` & `types/risk.ts` | Klien HTTP `fetch` bertipe penuh menuju `VITE_API_BASE_URL` (default `http://localhost:8000`) dan kontrak TypeScript 1:1 dengan skema Pydantic. |

## 2. Setup, Build & Jalankan (Windows PowerShell)

```powershell
# Jalankan dari root repository: PS D:\porto\100 day\day 54>
cd frontend
npm install

# Type-check & Production Build (menghasilkan frontend/dist/)
npm run build

# Jalankan mode development
npm run dev
```

## 3. Keterbatasan UX & Catatan Jujur

- Nilai `Cohort Percentile` pada kartu skor tunggal menampilkan `n/a` apabila `reference_cohort_size == 0` (karena berkas contoh `test_examples.csv` belum menyertakan kolom skor mentah); seluruh fungsi skor risiko, kartogram 27-UF, kurva sensitivitas, dan antrean Top-K tetap berjalan penuh.
- Aplikasi dirancang bebas emoji (`0` emoji di seluruh kode & UI) dan mewajibkan backend FastAPI aktif di port `8000`.
