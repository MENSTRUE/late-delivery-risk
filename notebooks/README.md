# Notebooks - LateDelivery Risk

Contains the complete reproducible 11-section Kaggle research notebook (`day54_late_delivery_risk.ipynb`) covering:
1. 9-table Olist CSV provenance, SHA-256 inventory, and primary/foreign-key relational audit.
2. Eligibility filtering (`96,470` delivered orders) and baseline checkout feature contract.
3. Product, seller, and Haversine ZIP-centroid geographic enrichment.
4. Strictly causal point-in-time historical aggregates (`merge_asof(..., direction='backward', allow_exact_matches=False)`).
5. Chronological split with outcome-maturity embargo (`5,933` boundary orders excluded).
6. 10-model rolling expanding-window development validation (zero-warning LightGBM/XGBoost/CatBoost/Logistic pipelines).
7. Validation-only champion lock (`logistic_base`) and F1 threshold selection.
8. Reused exploratory temporal evaluation, state error analysis, and Top-1%/5%/10%/20% capacity triage metrics.
9. Day-cluster bootstrap 95% confidence intervals and validation-only permutation importance.
10. Joblib reload parity verification (`EXPORT PASS`) and CPU latency benchmark.
11. Bilingual summary generation, SHA-256 artifact manifest, and verified ZIP packaging.
