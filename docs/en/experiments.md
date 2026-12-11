# Experiment Design & Model Ladder — LateDelivery Risk

## 1. Rolling 3-Fold Expanding-Window Validation

Because Brazilian e-commerce late rates shifted substantially across 2017–2018, model selection uses **3 expanding-window temporal validation folds** (2 internal training folds plus the primary validation fold `2018-02-27` to `2018-05-28`). Folds receive equal weight and models are ranked by **Mean AP Lift over fold prevalence**.

## 2. Complete Benchmark Across 10 Candidates

| Rank | Model | Feature Set | Mean AP Lift | Mean AP | Mean ROC-AUC |
| :---: | :--- | :--- | :---: | :---: | :---: |
| **1** | **`logistic_base` (Champion)** | Checkout Base (`11` features) | **1.7671** | 0.0970 | 0.5974 |
| 2 | `logistic_static` | Base + Static Enrichment | 1.7633 | 0.1018 | 0.6105 |
| 3 | `cat_static` | Base + Static Enrichment | 1.7232 | **0.1082** | **0.6220** |
| 4 | `cat_online` | Base + Static + Online History | 1.6697 | 0.1057 | 0.6105 |
| 5 | `cat_online_weighted` | Base + Static + Online (Weighted) | 1.6685 | 0.1060 | 0.5849 |
| 6 | `lgb_online_weighted` | Base + Static + Online (Weighted) | 1.5534 | 0.0987 | 0.6076 |
| 7 | `lgb_online` | Base + Static + Online History | 1.4887 | 0.0972 | 0.5951 |
| 8 | `xgb_online` | Base + Static + Online History | 1.3906 | 0.0896 | 0.5674 |
| 9 | `lgb_static` | Base + Static Enrichment | 1.2303 | 0.0756 | 0.5320 |
| 10 | `dummy` | Stratified/Prior Baseline | 1.0000 | 0.0631 | 0.5000 |

| Validation Model Comparison | Validation Threshold Sweep | Validation Permutation Importance |
| :---: | :---: | :---: |
| ![Validation Comparison](../../assets/plots/validation_comparison.png) | ![Validation Thresholds](../../assets/plots/validation_thresholds.png) | ![Validation Importance](../../assets/plots/validation_importance.png) |

## 3. Why `logistic_base` Won Champion Selection

- **Regime-Shift Stability:** Tree models using online historical aggregates (`cat_online`, `lgb_online`, `xgb_online`) performed well on stationary periods but degraded sharply on fold 2 during logistics regime shifts.
- **Regularized Generalization:** `logistic_base` delivered the highest **Mean AP Lift (`1.7671`)** across folds with `0.1041 ms/row` CPU inference latency, locking it as the official champion in `reports/champion.json` alongside validation F1 threshold `0.049348`.
