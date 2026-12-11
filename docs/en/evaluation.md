# Evaluation & Capacity Triage — LateDelivery Risk

## 1. Evaluation Protocol Disclosure (*Non-Blind Reused Period*)

The temporal evaluation window (`2018-05-30` to `2018-08-29`, `n = 18,873`, `673–674` late orders, `3.57%` prevalence) was previously observed during an earlier baseline iteration (`reports/evaluation_protocol.json`). In accordance with scientific integrity rules, all metrics below are reported explicitly as **reused exploratory temporal evaluation**, not a fresh blind holdout.

## 2. Ranking & Fixed-Threshold Metrics (`0.049348`)

| Metric | Value | 95% Day-Cluster Bootstrap CI |
| :--- | :---: | :---: |
| **Average Precision (AP)** | **0.0754** | `[0.0632, 0.0877]` |
| **ROC-AUC** | **0.7173** | `[0.6904, 0.7410]` |
| **Brier Score / Log Loss** | `0.0343` / `0.1491` | — |
| **Fixed-Threshold Precision / Recall / F1** | `6.50%` / `78.45%` / `0.1200` | — |
| **Balanced Accuracy / Confusion Matrix** | `0.6836` (`TN=10,604, FP=7,596, FN=145, TP=528`) | — |

| Precision-Recall Curve | ROC Curve | Confusion Matrix | Calibration Curve |
| :---: | :---: | :---: | :---: |
| ![PR Curve](../../assets/plots/test_pr.png) | ![ROC Curve](../../assets/plots/test_roc.png) | ![Confusion Matrix](../../assets/plots/test_confusion_matrix.png) | ![Calibration](../../assets/plots/test_calibration.png) |

## 3. Primary Operational KPI: Capacity-Based Top-K Triage

Because prevalence dropped from `9.22%` (validation) to `3.57%` (evaluation), the validation-locked F1 threshold (`0.0493`) flags `43.05%` of orders (`8,124` orders) at only `6.50%` precision. Ranking orders by risk score into a fixed daily review budget yields substantially higher operational precision:

| Daily Review Capacity | Orders Reviewed | Precision@K | Recall@K | Lift vs Base Rate (`3.57%`) |
| :--- | ---: | :---: | :---: | :---: |
| **Top 1%** | 189 | **16.93%** | 4.75% | **4.75x** |
| **Top 5%** | 944 | **9.22%** | 12.93% | **2.58x** |
| **Top 10%** | 1,888 | **6.67%** | 18.72% | **1.87x** |
| **Top 20%** | 3,775 | **6.28%** | 35.22% | **1.76x** |

## 4. Regional Error Analysis (`reports/state_error_analysis.csv`)

Under the global `0.0493` threshold, distant states experience severe false-positive rates (`BA: 86.1%` error, `SC: 80.0%`, `ES: 79.0%`, `RJ: 76.5%`), whereas core southeastern/southern states show far lower error (`MG: 4.6%`, `PR: 18.6%`, `SP: 29.0%`).
