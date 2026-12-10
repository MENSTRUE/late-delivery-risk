# LateDelivery Risk — Day 54 V2 (FINAL)
Source: https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce  
Working snapshot: https://www.kaggle.com/datasets/loliwibu/day-54-dataset  
Source license listing: CC BY-NC-SA 4.0; verify snapshot and rights.

## Scope & Product Lesson (Verify)
Order-placement risk of delivery after promised calendar date, conditional on delivered orders. Checkout availability of promise and item fields is assumed. Not a causal or production system.  
**Product Lesson (Verify):** Under severe base-rate shift (validation late rate `9.22%` -> test late rate `3.57%`), a fixed validation F1 threshold yields high recall (`78.5%`) but low precision (`6.5%`). Operational review should prioritize **capacity-based top-k ranking** rather than a static probability cutoff.

## Method & Key Results
Geographic/product features, causal point-in-time historical aggregates, order-level aggregation, key uniqueness checks, chronological split with outcome maturity embargo, and zero-warning train-only preprocessing (`set_output(transform='pandas')`). Champion selected by mean rolling validation AP lift; threshold by validation F1.
- **Champion:** `logistic_base` | **Validation F1 Threshold:** `0.0493`
- **Reused Exploratory Test (`n=18,873`, not blind):** AP=`0.0754` (95% CI `[0.0632, 0.0877]`), ROC-AUC=`0.7173`, F1=`0.1200`, Brier=`0.0343`
- **Primary Capacity Triage (Top 5% — `944` orders):** Precision@5%=`9.22%`, Recall@5%=`12.93%`, Lift@5%=`2.58x`
- **Primary Capacity Triage (Top 10% — `1888` orders):** Precision@10%=`6.67%`, Recall@10%=`18.72%`, Lift@10%=`1.87x`

## Limits
Completed-order selection, historical Brazil domain, no external validation, no probability calibration fitting, no comprehensive customer/seller dependence audit. Day-cluster bootstrap is approximate. Online history requires a point-in-time event store; static metadata availability not verified. Scores are not calibrated probabilities. V1 test already observed.

## Reproduce
Attach source snapshot, run notebook in order on CPU. See `reports/environment.json`, `reports/source_registry.json`, `reports/frozen_split.csv`, `reports/champion.json`, `reports/capacity_metrics.csv`, and `reports/test_metrics.json`. Load only trusted `models/champion.joblib` with matching versions; feature order in `models/feature_contract.json`.
