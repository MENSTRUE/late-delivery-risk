# Methodology & Feature Engineering — LateDelivery Risk

## 1. Target Formulation & Prediction Cutoff

Predictions are made **at order checkout (`order_purchase_timestamp`)** prior to warehouse fulfillment or carrier handoff:
$$\text{late}_i = \mathbb{I}\Big(\text{normalize}(\text{order\_delivered\_customer\_date}_i) > \text{normalize}(\text{order\_estimated\_delivery\_date}_i)\Big)$$

## 2. Three Candidate Feature Sets Evaluated

1. **Base Checkout Features (`11` features — Used by `logistic_base` Champion):**
   - Numeric (`10`): `item_count`, `price_total`, `freight_total`, `seller_count`, `product_count`, `promise_days`, `purchase_hour`, `purchase_weekday`, `purchase_month`, `freight_ratio`.
   - Categorical (`1`): `customer_state` (27 Brazilian UF codes).
2. **Static Enrichment Features (`static` Candidate):**
   - Adds Haversine distance between seller and customer ZIP centroids, product weight & volume, cross-state fraction (`same_state_fraction`), `seller_state`, `primary_category`, and `route_state`.
3. **Causal Point-in-Time Online History (`online` Candidate):**
   - Empirical-Bayes smoothed historical late rates (prior `0.07`, strength `20`) across `seller`, `route`, `category`, and `region`, plus trailing 7-day seller order volume.
   - Computed strictly causally via `pd.merge_asof(..., direction='backward', allow_exact_matches=False)` verifying `event_time < order_purchase_timestamp`.

## 3. Chronological Split & Outcome-Maturity Embargo

- Orders are partitioned chronologically by purchase day into `70%` Train (`53,033`), `15%` Validation (`18,631`), and `15%` Temporal Evaluation (`18,873`).
- **Outcome-Maturity Embargo:** Excludes **`5,933` boundary-crossing orders** delivered on or after the start timestamp of the next split so future label realizations never leak across split boundaries.

## 4. Preprocessing Pipeline (`models/champion.joblib`)

- Numeric branch: `SimpleImputer(strategy='median')` followed by `StandardScaler()`.
- Categorical branch (`customer_state`): `SimpleImputer(strategy='most_frequent')` followed by `OneHotEncoder(handle_unknown='ignore', sparse_output=False)`.
- All transformers are fitted strictly inside each training fold.
