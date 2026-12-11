# frontend/AGENTS.md — LateDelivery Risk Web Console Rules

Melengkapi [Root AGENTS.md](../AGENTS.md) khusus untuk konsol React + TypeScript + Tailwind CSS + Recharts pada `frontend/`.

- **Status:** Terimplementasi & Terverifikasi (`npm run build` sukses dalam `3.65s`; 3 tangkapan layar aplikasi live terarsip di `assets/screenshots/`).
- **Integrasi Backend Nyata:** Semua skor risiko, kurva sensitivitas, antrean kapasitas, dan panel audit wajib diambil melalui `src/services/api.ts` dari `VITE_API_BASE_URL` (default `http://localhost:8000`).
- **Standar UI & Bebas Emoji:** Gunakan tipografi `IBM Plex Sans` + `JetBrains Mono` (`tabular-nums`), **0 emoji** di seluruh antarmuka, dan tampilkan pengungkapan bahwa skor risiko bersifat *uncalibrated* sehingga triase menggunakan antrean kapasitas Top-K.
- **Gerbang Build:** Setiap perubahan kode wajib lolos `npm run build` (`tsc -b && vite build`) tanpa error TypeScript.
