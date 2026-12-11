# Limitations & Claim Boundaries — LateDelivery Risk

## 1. Research & Domain Limitations

1. **Reused Exploratory Temporal Window (*Not Blind*):** The evaluation window (`2018-05-30` to `2018-08-29`) was inspected during an earlier baseline run (`reports/evaluation_protocol.json`), so evaluation metrics are not claimed as a fresh blind holdout.
2. **Delivered-Order Survivorship Bias:** Trained strictly on `96,470` `delivered` orders; canceled or lost shipments are excluded.
3. **Severe Prevalence Shift (`9.22% -> 3.57%`):** Early-2018 Brazilian logistics disruptions inflated validation prevalence `2.58x` above the evaluation period, causing the static `0.0493` threshold to trigger `7,596` false positives.
4. **Sharp Regional Error Disparity:** Under the global threshold, error rates spike in distant states (`BA 86.1%`, `SC 80.0%`, `ES 79.0%`, `RJ 76.5%`) compared to `MG` (`4.6%`) or `SP` (`29.0%`).
5. **Uncalibrated Scores & Historical Scope:** Output scores serve as uncalibrated ranking signals for Top-K capacity queues rather than calibrated probabilities, and are bounded to 2016–2018 Brazilian e-commerce without repeated-entity clustering audits.

## 2. Current Technical & Application Limitations

- **Cohort Percentile (`cohort_percentile`):** `assets/examples/test_examples.csv` does not currently include raw probability scores, so `reference_cohort_size` is `0` and the single-order card displays `n/a` for cohort percentile.
- **Automated Browser E2E:** Automated UI tests (Playwright/Vitest) are not yet implemented, although 3 live connected screenshots are archived in `assets/screenshots/`.

## 3. Claim Boundaries Summary

| Category | Claimed (Verified) | NOT Claimed |
| :--- | :--- | :--- |
| **Data** | 9-table Olist audit (`96,470` eligible), causal `merge_asof`, `5,933`-order embargo | Cancellation prediction or external non-Brazil generalization |
| **Model** | `logistic_base` leads rolling 3-fold (`1.7671` AP lift), `Top-5% Lift 2.58x`, `EXPORT PASS` | Fresh blind-test superiority, calibrated probabilities, or ONNX export |
| **Application** | Modular FastAPI (`8/8 pytest`), React + Recharts (`vite build`), 3 live screenshots | Production SLA readiness or public authentication hardening |
