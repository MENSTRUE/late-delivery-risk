# Dataset Provenance & Dataset Card — LateDelivery Risk

This document serves as the **Dataset Card** and complete provenance record for all 9 relational tables audited in Day 54 — LateDelivery Risk.

## 1. Dataset Identity, Version & Official Links

| Field | Details |
| :--- | :--- |
| **Upstream Dataset** | Brazilian E-Commerce Public Dataset by Olist |
| **Official Upstream URL** | https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce |
| **Working Kaggle Snapshot** | https://www.kaggle.com/datasets/loliwibu/day-54-dataset |
| **Temporal Span** | Brazilian e-commerce orders from `2016-09-15` through `2018-08-29` |
| **License** | `CC BY-NC-SA 4.0` per source listing (confirm snapshot rights before commercial redistribution) |
| **Storage Location** | Mounted on Kaggle at `/kaggle/input/datasets/loliwibu/day-54-dataset`. **Not stored in GitHub** (FIXED STANDARD rule: no `datasets/` directory). |

## 2. Complete Inventory of 9 Relational Olist Tables

| CSV File | Rows | Primary Key | Pipeline Usage |
| :--- | ---: | :--- | :--- |
| `olist_orders_dataset.csv` | 99,441 | `order_id` | Order status, checkout timestamp, and promised vs actual delivery dates |
| `olist_order_items_dataset.csv` | 112,650 | `(order_id, order_item_id)` | Aggregates `item_count`, `price_total`, `freight_total`, `seller_count`, `product_count` |
| `olist_customers_dataset.csv` | 99,441 | `customer_id` | Customer UF state `customer_state` & ZIP prefix |
| `olist_products_dataset.csv` | 32,951 | `product_id` | Weight, volume dimensions, and category for `static` candidate features |
| `olist_sellers_dataset.csv` | 3,095 | `seller_id` | Seller UF state & ZIP prefix for `static` & `online` candidates |
| `olist_geolocation_dataset.csv` | 1,000,163 | `geolocation_zip_code_prefix` | Aggregated into ZIP-prefix coordinate centroids for Haversine distance |
| `product_category_name_translation.csv` | 71 | `product_category_name` | Portuguese-to-English product category mapping |
| `olist_order_payments_dataset.csv` | 103,886 | `(order_id, payment_sequential)` | Audited; **excluded from model features** to prevent post-checkout leakage |
| `olist_order_reviews_dataset.csv` | 99,224 | `review_id` | Audited; **excluded from model features** because reviews are created post-delivery |

*Per-file SHA-256 checksums are recorded in `reports/source_registry.json`.*

## 3. Eligibility Audit & Class Balance

- Out of `99,441` raw orders, `2,963` non-delivered orders (`shipped 1,107`, `canceled 625`, `unavailable 609`, `invoiced 314`, `processing 301`, `created 5`, `approved 2`) and `8` orders with missing timestamps were removed.
- Resulting eligible cohort: **`96,470` delivered orders** (`89,936` on-time, `6,534` late; **`6.77%`** overall late prevalence).

![Monthly Eligible Orders Profile](../../assets/plots/training_monthly_profile.png)

## 4. How to Re-Acquire the Dataset

1. **Via Experimental Kaggle Snapshot:**
   - Download from https://www.kaggle.com/datasets/loliwibu/day-54-dataset, or via Windows PowerShell:
     ```powershell
     curl.exe -L -o day54_dataset.zip "https://www.kaggle.com/api/v1/datasets/download/loliwibu/day-54-dataset"
     tar.exe -xf day54_dataset.zip -C "D:\datasets\day54"
     ```
2. **Via Official Olist Source:**
   - Download directly from https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce and verify SHA-256 digests against `reports/source_registry.json`.
