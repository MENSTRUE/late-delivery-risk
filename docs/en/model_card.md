# Model Card — LateDelivery Risk (`logistic_base` Champion)

## 1. Model Details
- **Name & Version:** LateDelivery Risk — `logistic_base` (Day 54/100).
- **Architecture:** `sklearn.pipeline.Pipeline` (`ColumnTransformer` with `SimpleImputer` + `StandardScaler` + `OneHotEncoder(handle_unknown='ignore')` + `LogisticRegression`).
- **Artifacts:** `models/champion.joblib` and `models/feature_contract.json`.
- **License:** MIT (Repository `LICENSE`) & BSD-3-Clause (`scikit-learn`).

## 2. Intended Use & Out-of-Scope Use
- **Intended Use:** Ranks incoming e-commerce orders at checkout by late-delivery risk to populate daily capacity-budgeted human review queues (Top 1% / Top 5% / Top 10%).
- **Out-of-Scope Use:** Not suitable for automated order cancellation/blocking via fixed probability cutoffs, does not model undelivered/canceled orders, and does not generalize outside 2016–2018 Brazilian e-commerce without local retraining.

## 3. Training & Evaluation Data
- **Train (`2016-09-15` to `2018-02-23`):** `53,033` delivered orders (`5.02%` late).
- **Validation (`2018-02-27` to `2018-05-28`):** `18,631` delivered orders (`9.22%` late).
- **Reused Exploratory Temporal Evaluation (`2018-05-30` to `2018-08-29`):** `18,873` delivered orders (`3.57%` late).

## 4. Input & Output Contract
- **Inputs (11 columns):** `item_count`, `price_total`, `freight_total`, `seller_count`, `product_count`, `promise_days`, `purchase_hour`, `purchase_weekday`, `purchase_month`, `freight_ratio`, `customer_state`.
- **Output:** Continuous risk ranking score in `[0.0, 1.0]` for class `1` (`late`). Scores are **uncalibrated ranking signals**.

## 5. Verified Performance
- **Rolling Validation:** Mean AP Lift `1.7671`, Mean AP `0.0970`, Mean ROC-AUC `0.5974`.
- **Temporal Evaluation (`n = 18,873`):** AP `0.0754` (95% CI `[0.0632, 0.0877]`), ROC-AUC `0.7173` (95% CI `[0.6904, 0.7410]`).
- **Capacity Triage Lift:** Top 1% **`4.75x`** (`16.93%` precision), Top 5% **`2.58x`** (`9.22%` precision), Top 10% **`1.87x`** (`6.67%` precision).

## 6. Bias, Risks & Security
- **Regional Disparity:** Because historical late rates vary sharply across Brazilian states (`MG` vs `BA`/`RJ`/`SC`), global thresholds produce uneven false-positive burdens across regions.
- **Pickle Security:** Load `models/champion.joblib` exclusively from SHA-256 verified locations (`reports/artifact_manifest.json`) using `scikit-learn==1.6.1`.
