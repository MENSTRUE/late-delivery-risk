# Day 54/100 - LateDelivery Risk

Order-placement risk scoring of e-commerce delivery after the promised calendar date, conditional on completed deliveries, using strict outcome-maturity embargo, rolling temporal validation, and capacity-based top-k triage.

> **Project Phase Status:**
> - **Phase 0 (Repository & Source Audit):** Completed
> - **Phase 1 (Relational Audit, Feature Engineering, Rolling Validation, Evaluation & Model Export):** Completed & Verified (`EXPORT PASS`)
> - **Phase 2 (Backend FastAPI Inference & Triage API):** Planned (not yet implemented)
> - **Phase 3 (Frontend Risk Triage Console):** Planned (not yet implemented)
> - **Phase 4 (End-to-End Integration & Deployment):** Planned (not yet implemented)

---

## 1. Project Overview
**LateDelivery Risk** (Day 54 of the *100 Days of Projects* portfolio) evaluates whether checkout-time order metadata, geographic enrichment, and causal point-in-time historical aggregates can prioritize high-risk orders likely to miss their promised delivery date before fulfillment begins.

## 2. Problem Statement
Late deliveries drive customer churn, support escalations, and refund costs. Operational teams have limited daily review capacity and need a pre-fulfillment risk ranker that avoids post-checkout leakage (such as carrier handoff timestamps or customer reviews) and degrades gracefully when late-delivery base rates shift over time.

## 3. Objectives and Scope
- **Objectives:** Audit all 9 relational Olist e-commerce tables, build strictly causal point-in-time history features, benchmark 10 baseline/linear/GBDT configurations across 3 expanding temporal folds, verify reload parity, and quantify both fixed-threshold and capacity-based top-k triage performance.
- **In-Scope:** Binary classification and risk ranking at checkout time (`order_purchase_timestamp`), conditional on delivered orders.
- **Out-of-Scope:** Predicting order cancellations, causal intervention modeling, calibrated probability guarantees, and live production carrier routing.

## 4. Before-Now-Next
- **Before:** Raw relational CSV tables with unverified keys, high risk of temporal/post-checkout leakage, and no drift-resilient triage policy.
- **Now:** Fully audited 11-section pipeline with `logistic_base` champion (`mean_ap_lift = 1.7671`), `0.7173` ROC-AUC / `0.0754` AP on the reused temporal period, `2.58x` Top-5% capacity lift, `4.75x` Top-1% lift, `EXPORT PASS` reload parity (`0.104 ms/row`), and SHA-256 artifact manifest.
- **Next:** Implement Phase 2 FastAPI scoring/triage backend (`backend/`) and Phase 3 interactive triage console (`frontend/`), followed by end-to-end verification and application screenshots.

## 5. Dataset Sources and Provenance
- **Original Source:** [Brazilian E-Commerce Public Dataset by Olist](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce)
- **Working Kaggle Snapshot:** [loliwibu/day-54-dataset](https://www.kaggle.com/datasets/loliwibu/day-54-dataset)
- **License Listing:** `CC BY-NC-SA 4.0` per source listing (verify snapshot and underlying rights before commercial redistribution).

## 6. Dataset Audit
All 9 Olist CSV files were hashed (SHA-256) and audited for primary key uniqueness (`order_id`, `customer_id`, `(order_id, order_item_id)`) and referential integrity:
- `olist_orders_dataset.csv`: `99,441` rows (`96,478` delivered, `1,107` shipped, `625` canceled, `609` unavailable, `314` invoiced, `301` processing, `5` created, `2` approved).
- `olist_order_items_dataset.csv`: `112,650` rows; `olist_customers_dataset.csv`: `99,441` rows; `olist_products_dataset.csv`: `32,951` rows; `olist_sellers_dataset.csv`: `3,095` rows; `olist_geolocation_dataset.csv`: `1,000,163` rows; `product_category_name_translation.csv`: `71` rows.
- Eligibility filtering removed `2,963` non-delivered orders and `8` orders with missing timestamps, yielding **`96,470` eligible delivered orders** (`89,936` on-time, `6,534` late; `6.77%` overall late rate).

## 7. Label / Class Definitions
- **Target (`late`):** Binary indicator (`0 = on_time`, `1 = late`), where `late = 1` if `order_delivered_customer_date.normalize() > order_estimated_delivery_date.normalize()`.
- **Checkout Features (`logistic_base` champion contract):**
  - Numeric (`10`): `item_count`, `price_total`, `freight_total`, `seller_count`, `product_count`, `promise_days`, `purchase_hour`, `purchase_weekday`, `purchase_month`, `freight_ratio`.
  - Categorical (`1`): `customer_state`.
- **Additional Candidate Feature Sets Tested:** Static enrichment (Haversine ZIP distance, weight, volume, `same_state_fraction`, `seller_state`, `primary_category`, `route_state`) and causal online point-in-time historical rates (`seller`, `route`, `category`, `region` with empirical-Bayes prior `0.07`, strength `20`, plus trailing 7-day seller order volume).

## 8. Data Split
Chronological split by purchase day (`70%` / `15%` / `15%`) with outcome-maturity embargo excluding `5,933` unresolved boundary orders whose delivery occurred on or after the next split boundary:
- **Train (`2016-09-15` to `2018-02-23`):** `53,033` orders (`5.02%` late)
- **Validation (`2018-02-27` to `2018-05-28`):** `18,631` orders (`9.22%` late)
- **Reused Exploratory Temporal Evaluation (`2018-05-30` to `2018-08-29`):** `18,873` orders (`3.57%` late)

## 9. Leakage Prevention and Its Limitations
- **Controls:** Post-checkout fields (`order_status`, approval/carrier/delivery timestamps, `shipping_limit_date`, reviews, payments, raw IDs) are excluded; point-in-time histories use `merge_asof(..., direction='backward', allow_exact_matches=False)` verifying `event_time < order_purchase_timestamp`; preprocessing is fitted strictly inside each training fold; outcome-maturity embargo prevents label leakage across temporal boundaries.
- **Limitations:** Completed-order selection excludes canceled/lost shipments; static product/seller/ZIP tables are retrospective proxies rather than verified checkout-time snapshots; the final temporal period was already observed during an earlier baseline iteration and is therefore reported strictly as **reused exploratory temporal evaluation**, never as a fresh blind test.

## 10. Methodology and Model Architecture
Ten fixed candidate pipelines (`Dummy`, `LogisticRegression`, `CatBoost`, `LightGBM`, `XGBoost` across `base`, `static`, and `online` feature sets plus class-weighted variants) were compared with zero-warning `ColumnTransformer(..., verbose_feature_names_out=False).set_output(transform='pandas')`. The winning architecture is **`logistic_base`** (`SimpleImputer(median)` + `StandardScaler` + `OneHotEncoder(handle_unknown='ignore')` + `LogisticRegression`).

## 11. Experiment Design
Three expanding-window development folds (2 internal training folds + original validation fold), ranked by **mean AP lift over fold prevalence** (equal fold weight):

| Rank | Model | Mean AP Lift | Mean AP | Mean ROC-AUC |
| :---: | :--- | :---: | :---: | :---: |
| **1** | **`logistic_base` (Champion)** | **1.7671** | 0.0970 | 0.5974 |
| 2 | `logistic_static` | 1.7633 | 0.1018 | 0.6105 |
| 3 | `cat_static` | 1.7232 | **0.1082** | **0.6220** |
| 4 | `cat_online` | 1.6697 | 0.1057 | 0.6105 |
| 5 | `cat_online_weighted` | 1.6685 | 0.1060 | 0.5849 |
| 6 | `lgb_online_weighted` | 1.5534 | 0.0987 | 0.6076 |
| 7 | `lgb_online` | 1.4887 | 0.0972 | 0.5951 |
| 8 | `xgb_online` | 1.3906 | 0.0896 | 0.5674 |
| 9 | `lgb_static` | 1.2303 | 0.0756 | 0.5320 |
| 10 | `dummy` | 1.0000 | 0.0631 | 0.5000 |

## 12. Champion Selection Logic
Locked before evaluation: select the candidate with highest **mean rolling validation AP lift**, then choose the binary threshold (`0.049348`) maximizing validation F1 on a fixed quantile+linear grid (tie-break: higher threshold). Complex tree models and online history features overfit temporal regime shifts (notably fold 2) and did not beat the simpler regularized linear baseline on mean AP lift.

## 13. Held-Out Metrics (Reused Exploratory Temporal Period, Not Blind)
Evaluated once on `n = 18,873` orders (`2018-05-30` to `2018-08-29`, late prevalence `3.57%`):

| Evaluation Dimension | Metric | Value |
| :--- | :--- | :---: |
| **Ranking** | Average Precision (AP) | **0.0754** (95% CI `[0.0632, 0.0877]`) |
| **Ranking** | ROC-AUC | **0.7173** (95% CI `[0.6904, 0.7410]`) |
| **Probabilistic** | Brier Score / Log Loss | `0.0343` / `0.1491` |
| **Fixed Threshold (`0.0493`)** | Precision / Recall / F1 | `6.50%` / `78.45%` / `0.1200` |
| **Fixed Threshold (`0.0493`)** | Balanced Accuracy | `0.6836` (`TN=10,604, FP=7,596, FN=145, TP=528`) |

### Primary Operational KPI: Capacity-Based Top-K Triage (`reports/capacity_metrics.csv`)

| Daily Review Capacity | Orders Flagged | Precision@K | Recall@K | Lift over Base Rate (`3.57%`) |
| :---: | :---: | :---: | :---: | :---: |
| **Top 1%** | 189 | **16.93%** | 4.75% | **4.75x** |
| **Top 5%** | 944 | **9.22%** | 12.93% | **2.58x** |
| **Top 10%** | 1,888 | **6.67%** | 18.72% | **1.87x** |
| **Top 20%** | 3,775 | **6.28%** | 35.22% | **1.76x** |

| Precision-Recall Curve | ROC Curve | Calibration Curve |
| :---: | :---: | :---: |
| ![PR Curve](assets/plots/test_pr.png) | ![ROC Curve](assets/plots/test_roc.png) | ![Calibration](assets/plots/test_calibration.png) |

## 14. Results Interpretation
- **Severe Prevalence Drift:** Validation late rate (`9.22%`, coinciding with early-2018 Brazilian logistics disruptions) is `2.58x` higher than the subsequent test period (`3.57%`). As a result, the validation-locked F1 threshold (`0.0493`) flags `43%` of test orders, producing high recall (`78.45%`) but low precision (`6.50%`).
- **Regional Error Concentration:** State-level error rates at the fixed threshold vary sharply (`MG: 4.6%`, `PR: 18.6%`, `SP: 29.0%` vs `RJ: 76.5%`, `ES: 79.0%`, `SC: 80.0%`, `BA: 86.1%`), confirming that a single global threshold is brittle across states.
- **Product Lesson (`Verify`):** Verify metrics under temporal drift and inspect regional failure cases before rollout; deploy the model as a **capacity-budgeted top-k review queue** (e.g., Top 5% at `2.58x` lift) paired with human ops verification rather than an automated fixed-threshold trigger.

## 15. Known Limitations
- Conditional on delivered orders only (survivorship bias relative to canceled/undelivered shipments).
- Historical Brazilian e-commerce domain (2016-2018); no external validation on other regions or years.
- Output scores are uncalibrated risk rankings, not calibrated probabilities.
- Day-cluster bootstrap (`300` replicates) approximates within-day correlation for a fixed model without refitting uncertainty.
- No comprehensive seller/customer repeat-entity clustering audit.

## 16. Claim Boundaries
- **Implemented & Verified:** Relational audit, leakage-controlled feature pipelines, rolling temporal validation, capacity triage evaluation, and `joblib` reload parity (`EXPORT PASS`, `0.104 ms/row`).
- **Not Claimed:** Blind test superiority (evaluation period was previously viewed), calibrated probabilities, ONNX export, causal intervention effect, or production deployment readiness.

## 17. Repository Structure
```text
late-delivery-risk/
â”œâ”€â”€ README.md
â”œâ”€â”€ AGENTS.md
â”œâ”€â”€ LICENSE
â”œâ”€â”€ .gitignore
â”œâ”€â”€ .env.example
â”œâ”€â”€ notebooks/
â”‚   â””â”€â”€ README.md
â”œâ”€â”€ models/
â”‚   â””â”€â”€ README.md
â”œâ”€â”€ reports/
â”‚   â””â”€â”€ README.md
â”œâ”€â”€ assets/
â”‚   â”œâ”€â”€ README.md
â”‚   â”œâ”€â”€ plots/
â”‚   â”œâ”€â”€ examples/
â”‚   â”œâ”€â”€ screenshots/
â”‚   â””â”€â”€ diagrams/
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ README.md
â”‚   â”œâ”€â”€ AGENTS.md
â”‚   â”œâ”€â”€ app/
â”‚   â”‚   â”œâ”€â”€ api/routes/
â”‚   â”‚   â”œâ”€â”€ core/
â”‚   â”‚   â”œâ”€â”€ inference/
â”‚   â”‚   â”œâ”€â”€ schemas/
â”‚   â”‚   â””â”€â”€ services/
â”‚   â””â”€â”€ tests/
â”œâ”€â”€ frontend/
â”‚   â”œâ”€â”€ README.md
â”‚   â”œâ”€â”€ AGENTS.md
â”‚   â”œâ”€â”€ public/
â”‚   â””â”€â”€ src/
â”‚       â”œâ”€â”€ components/
â”‚       â”œâ”€â”€ pages/
â”‚       â”œâ”€â”€ hooks/
â”‚       â”œâ”€â”€ services/
â”‚       â”œâ”€â”€ types/
â”‚       â””â”€â”€ styles/
â”œâ”€â”€ docs/
â”‚   â”œâ”€â”€ README.md
â”‚   â”œâ”€â”€ id/
â”‚   â””â”€â”€ en/
â””â”€â”€ scripts/
    â””â”€â”€ README.md
```

## 18. Requirements and Setup
Verified training environment (`reports/environment.json`):
- Python `3.13.16`, Pandas `2.3.3`, NumPy `2.1.3`, scikit-learn `1.6.1`, CatBoost `1.2.10`, LightGBM `4.6.0`, XGBoost `3.4.1`, joblib `1.6.0`, matplotlib `3.10.0`.

## 19. How to Run
Run local risk scoring once `models/champion.joblib` and `models/feature_contract.json` are placed in `models/`:
```python
import json
import joblib
import pandas as pd

contract = json.loads(open("models/feature_contract.json", encoding="utf-8").read())
model = joblib.load("models/champion.joblib")

sample = pd.DataFrame([{
    "item_count": 2,
    "price_total": 189.90,
    "freight_total": 28.50,
    "seller_count": 1,
    "product_count": 2,
    "promise_days": 14,
    "purchase_hour": 15,
    "purchase_weekday": 2,
    "purchase_month": 7,
    "freight_ratio": 28.50 / (189.90 + 28.50),
    "customer_state": "RJ",
}])[contract["features"]]

risk_score = float(model.predict_proba(sample)[0, 1])
print(f"Checkout late-delivery risk score: {risk_score:.4f}")
```

## 20. Reproducibility
Attach [loliwibu/day-54-dataset](https://www.kaggle.com/datasets/loliwibu/day-54-dataset) in Kaggle, run `notebooks/day54_late_delivery_risk.ipynb` top-to-bottom on CPU (`SEED = 42`), and verify checksums against `reports/artifact_manifest.json` and `reports/frozen_split.csv`.

## 21. Testing and Validation
- **Verified:** Serialized `models/champion.joblib` reload parity passed on `64` validation rows (`rtol=1e-7, atol=1e-8`, `EXPORT PASS`, `0.1041 ms/row` amortized CPU latency); ZIP archive integrity passed (`3,436,313 bytes`, CRC PASS).
- **Not Yet Tested:** Backend API endpoints (`backend/tests/`) and frontend triage UI (Phase 2/3 planned).

## 22. Deployment Guidance
For Phase 2/3 deployment, serve `champion.joblib` inside a stateless FastAPI worker, rank incoming daily orders by score into a fixed-capacity operations queue (e.g., Top 5% or Top 10%), monitor rolling state-level precision/recall weekly, and refit or recalibrate whenever regional base rates shift.

## 23. Security and Privacy
- Raw customer/order identifiers are excluded from model inputs and stripped from `assets/examples/test_examples.csv`.
- `joblib` relies on Python pickle: load `models/champion.joblib` exclusively from trusted, SHA-256 verified locations.

## 24. Troubleshooting
- **Missing column or wrong dtype error:** Align input DataFrame columns strictly to `models/feature_contract.json["features"]` and pass `customer_state` as a string UF code (e.g., `"SP"`, `"RJ"`).
- **High false-alarm rate with fixed threshold `0.0493`:** Switch from static thresholding to capacity-based top-k ranking (`reports/capacity_metrics.csv`).

## 25. FAQ
- **Why did `logistic_base` beat CatBoost, LightGBM, and XGBoost?** Rolling validation included a sharp base-rate regime shift in fold 2; tree ensembles and online historical rates overfit early-period patterns, whereas regularized logistic regression on core checkout fields generalized more consistently across folds.
- **Why is the test set labeled "reused exploratory" instead of "blind"?** Because the same temporal boundary (`2018-05-30` onward) was already inspected in an earlier baseline run. Scientific integrity requires disclosing that it is no longer a fresh blind holdout.

## 26. Roadmap
1. Extract verified Kaggle artifacts (`models/`, `reports/`, `assets/`, `docs/`, `notebooks/`) into this repository.
2. **Phase 2:** Build modular FastAPI backend in `backend/` with single scoring, batch capacity triage, and pytest validation.
3. **Phase 3:** Build interactive React + Tailwind triage console in `frontend/`.
4. **Phase 4:** Run end-to-end validation, capture real screenshots into `assets/screenshots/`, and update deployment notes.

## 27. License and Dataset / Model Attribution
- **Repository Code License:** MIT (`LICENSE`).
- **Dataset Attribution:** Olist Brazilian E-Commerce Public Dataset (`CC BY-NC-SA 4.0` per source listing; verify rights prior to commercial use).
- **Model Libraries:** scikit-learn (BSD-3-Clause), CatBoost (Apache-2.0), LightGBM (MIT), XGBoost (Apache-2.0).

## 28. References
1. Olist & Sionek â€” [Brazilian E-Commerce Public Dataset](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce).
2. Pedregosa et al. (2011) â€” *Scikit-learn: Machine Learning in Python*, JMLR.
3. Saito & Rehmsmeier (2015) â€” *The Precision-Recall Plot Is More Informative than the ROC Plot When Evaluating Binary Classifiers on Imbalanced Datasets*, PLOS ONE.

---
Bilingual notes: [English](docs/en/README.md) | [Bahasa Indonesia](docs/id/README.md)
