# Reports - LateDelivery Risk

Contains machine-generated JSON and CSV audit artifacts exported directly from the Kaggle execution:
- `environment.json`, `source_registry.json`, `relational_audit.json`, `eligibility_audit.csv`, `enrichment_audit.json`, `history_contract.json`: End-to-end data provenance and integrity logs.
- `frozen_split.csv`, `split_summary.json`, `evaluation_protocol.json`: Embargoed chronological split manifest and non-blind reused-test disclosure.
- `rolling_validation.csv`, `validation_results.csv` / `.json`, `validation_thresholds.csv`, `champion.json`: Rolling 3-fold selection results and threshold sweep.
- `test_metrics.json`, `test_per_class.json`, `test_predictions.csv`, `state_error_analysis.csv`, `capacity_metrics.csv`, `v1_v2_comparison.json`, `test_uncertainty.json`, `validation_importance.csv`: Reused exploratory temporal evaluation, capacity triage KPIs, bootstrap uncertainty, and feature importance.
- `export_verification.json`, `artifact_manifest.json`: Reload verification and complete SHA-256 manifest.
