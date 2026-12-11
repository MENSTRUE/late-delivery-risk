# Complete English Technical Documentation — LateDelivery Risk (Day 54/100)

Welcome to the complete technical documentation for **LateDelivery Risk**. This project models order-placement late-delivery risk (`order_purchase_timestamp`) conditional on delivered orders across 9 relational Olist Brazilian e-commerce tables, combining causal point-in-time historical replay, outcome-maturity embargo, rolling temporal validation, capacity-budgeted top-k triage, a modular FastAPI backend, and an interactive React + Tailwind + Recharts operations console.

## Verified Key Numbers

| Dimension | Verified Value | Evidence Artifact |
| :--- | :--- | :--- |
| **Eligible Olist Cohort** | `96,470` delivered orders (from `99,441` raw orders; `6.77%` late) | `reports/relational_audit.json`, `reports/eligibility_audit.csv` |
| **Embargoed Chronological Split** | Train `53,033` (`5.02%`), Val `18,631` (`9.22%`), Eval `18,873` (`3.57%`); `5,933` excluded | `reports/split_summary.json` |
| **Champion (Rolling 3-Fold)** | `logistic_base` (`Mean AP Lift = 1.7671`, `Mean AP = 0.0970`, `Mean ROC-AUC = 0.5974`) | `reports/validation_results.csv`, `reports/champion.json` |
| **Temporal Evaluation (`n = 18,873`)** | `AP = 0.0754` (CI `[0.0632, 0.0877]`), `ROC-AUC = 0.7173` (CI `[0.6904, 0.7410]`) | `reports/test_metrics.json`, `reports/test_uncertainty.json` |
| **Capacity Triage KPIs** | Top 1%: `16.93%` Prec (`4.75x` lift) · Top 5%: `9.22%` Prec (`2.58x` lift) · Top 10%: `6.67%` Prec (`1.87x` lift) | `reports/capacity_metrics.csv` |
| **Reload & Application Verification** | `EXPORT PASS` (`0.1041 ms/row`) · Backend `8/8 pytest` passed · Frontend `vite build` passed | `reports/export_verification.json`, `backend/tests/test_api.py` |

## Documentation Index (`docs/en/`)

1. [Dataset Provenance & Dataset Card](dataset_provenance.md)
2. [Methodology & Feature Engineering](methodology.md)
3. [Experiment Design & Model Ladder](experiments.md)
4. [Model Card](model_card.md)
5. [Evaluation & Capacity Triage](evaluation.md)
6. [System Architecture & API Contract](architecture.md)
7. [Reproducibility, Backup & Disaster Recovery](reproducibility.md)
8. [Deployment Guidance & Readiness](deployment.md)
9. [Limitations & Claim Boundaries](limitations.md)
10. [Troubleshooting & Diagnostics](troubleshooting.md)

Bahasa Indonesia equivalent: [Dokumentasi Lengkap Bahasa Indonesia](../id/README.md).
