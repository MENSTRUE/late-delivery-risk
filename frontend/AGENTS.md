# frontend/AGENTS.md — LateDelivery Risk Web Console

- **Status:** Implemented (Phase 3).
- **Live Integration Rule:** All risk scores, sensitivity curves, triage queues, and audit charts must come from `src/services/api.ts` talking to `VITE_API_BASE_URL` (default `http://localhost:8000`).
- **UI Standards:** Clean operational typography (`IBM Plex Sans` + `JetBrains Mono`, `tabular-nums`), zero emojis anywhere in the interface, strict TypeScript (`vite-env.d.ts` included), and explicit uncalibrated-score disclosure.
