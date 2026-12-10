# Models - LateDelivery Risk

Stores the verified serialized champion pipeline and serving feature contract exported from the Kaggle run.

## Artifacts
- `champion.joblib`: Scikit-learn `Pipeline` (`ColumnTransformer` with median imputation, standard scaling, and `OneHotEncoder(handle_unknown='ignore', sparse_output=False)` + `LogisticRegression`, selected as `logistic_base` champion by maximum mean rolling validation AP lift `1.7671`).
- `feature_contract.json`: Authoritative input schema (`10` numeric checkout features + `1` categorical `customer_state`), class order `[0, 1]`, uncalibrated-score disclosure, and recommended capacity-triage serving policy.

## Policy & Security
- All trained checkpoints in `models/` are tracked in Git (never gitignored). Use Git LFS if any individual artifact exceeds 100 MB.
- `champion.joblib` uses pickle serialization; load only from trusted, SHA-256 verified paths listed in `reports/artifact_manifest.json`.
- Reload parity verified (`EXPORT PASS`, `rtol=1e-7, atol=1e-8`, amortized CPU latency `0.104 ms/row`). ONNX export was not attempted or claimed.
