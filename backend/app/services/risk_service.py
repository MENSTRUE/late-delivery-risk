import json
import math
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd

from app.inference.model_loader import RiskModelRuntime, df_to_safe_records
from app.inference.states import BRAZIL_STATES, STATE_BY_UF
from app.schemas.risk import (
    CheckoutOrderRequest,
    OrderRiskResponse,
    RankedTriageItem,
    SensitivityPoint,
    SensitivityResponse,
    StateRiskPoint,
    TriageBatchRequest,
    TriageBatchResponse,
)

SCORE_DISCLOSURE = (
    "Uncalibrated pre-fulfillment risk ranking score (Olist 2016-2018 delivered orders). "
    "Use capacity-budgeted top-k triage queues rather than fixed global thresholds under prevalence drift."
)


class RiskService:
    def __init__(self, rt: RiskModelRuntime) -> None:
        self.rt = rt

    @staticmethod
    def _req_to_feature_dict(req: CheckoutOrderRequest) -> dict[str, Any]:
        return {
            "item_count": req.item_count,
            "price_total": req.price_total,
            "freight_total": req.freight_total,
            "seller_count": req.seller_count,
            "product_count": req.product_count,
            "promise_days": req.promise_days,
            "purchase_hour": req.purchase_hour,
            "purchase_weekday": req.purchase_weekday,
            "purchase_month": req.purchase_month,
            "freight_ratio": req.freight_ratio,
            "customer_state": req.customer_state,
        }

    def _build_order_response(
        self,
        req: CheckoutOrderRequest,
        score: float,
        inference_ms: float,
    ) -> OrderRiskResponse:
        st = STATE_BY_UF[req.customer_state]
        pct, tier = self.rt.percentile_and_tier(score)
        return OrderRiskResponse(
            order_ref=req.order_ref,
            customer_state=st.uf,
            state_name=st.name,
            region=st.region,
            risk_score=round(score, 6),
            cohort_percentile=pct,
            triage_tier=tier,
            fixed_threshold=round(self.rt.fixed_threshold, 6),
            fixed_threshold_flag=bool(score >= self.rt.fixed_threshold),
            freight_ratio=round(req.freight_ratio, 4),
            promise_days=req.promise_days,
            price_total=round(req.price_total, 2),
            freight_total=round(req.freight_total, 2),
            item_count=req.item_count,
            seller_count=req.seller_count,
            product_count=req.product_count,
            purchase_hour=req.purchase_hour,
            purchase_weekday=req.purchase_weekday,
            purchase_month=req.purchase_month,
            state_historical_error=self.rt.state_error_lookup.get(st.uf),
            model_name=self.rt.champion_name,
            inference_ms=round(inference_ms, 3),
            score_disclosure=SCORE_DISCLOSURE,
        )

    def predict_single(self, req: CheckoutOrderRequest) -> OrderRiskResponse:
        frame = pd.DataFrame([self._req_to_feature_dict(req)])
        scores, ms = self.rt.score_dataframe(frame)
        return self._build_order_response(req, scores[0], ms)

    def predict_sensitivity(self, req: CheckoutOrderRequest) -> SensitivityResponse:
        base = self._req_to_feature_dict(req)
        promise_grid = list(range(4, 46, 2))  # 21 points: 4..44 days

        rows_promise = [{**base, "promise_days": d} for d in promise_grid]
        rows_states = [{**base, "customer_state": s.uf} for s in BRAZIL_STATES]

        combined_df = pd.DataFrame(rows_promise + rows_states)
        scores, ms = self.rt.score_dataframe(combined_df)

        p_scores = scores[: len(rows_promise)]
        s_scores = scores[len(rows_promise) :]

        promise_curve: list[SensitivityPoint] = []
        for d, sc in zip(promise_grid, p_scores):
            pct, tier = self.rt.percentile_and_tier(sc)
            promise_curve.append(
                SensitivityPoint(
                    promise_days=d,
                    risk_score=round(sc, 6),
                    cohort_percentile=pct,
                    triage_tier=tier,
                )
            )

        state_radar: list[StateRiskPoint] = []
        for s, sc in zip(BRAZIL_STATES, s_scores):
            pct, tier = self.rt.percentile_and_tier(sc)
            hist = self.rt.state_error_lookup.get(s.uf) or {}
            err_rate = hist.get("error_rate")
            late_rate = hist.get("late_rate") or hist.get("prevalence") or hist.get("actual_late_rate")
            hist_n = hist.get("n") or hist.get("count") or hist.get("orders")
            state_radar.append(
                StateRiskPoint(
                    uf=s.uf,
                    name=s.name,
                    region=s.region,
                    col=s.col,
                    row=s.row,
                    risk_score=round(sc, 6),
                    cohort_percentile=pct,
                    triage_tier=tier,
                    historical_error_rate=float(err_rate) if err_rate is not None else None,
                    historical_late_rate=float(late_rate) if late_rate is not None else None,
                    historical_n=int(hist_n) if hist_n is not None else None,
                )
            )

        highest = max(state_radar, key=lambda x: x.risk_score)
        lowest = min(state_radar, key=lambda x: x.risk_score)
        return SensitivityResponse(
            promise_curve=promise_curve,
            state_radar=state_radar,
            highest_risk_state=highest,
            lowest_risk_state=lowest,
            inference_ms=round(ms, 3),
        )

    def triage_batch(self, req: TriageBatchRequest) -> TriageBatchResponse:
        frame = pd.DataFrame([self._req_to_feature_dict(it) for it in req.items])
        scores, ms = self.rt.score_dataframe(frame)

        total = len(req.items)
        budget_k = max(1, int(math.ceil(total * (req.capacity_pct / 100.0))))
        per_row_ms = ms / max(1, total)

        scored_pairs = sorted(
            zip(req.items, scores),
            key=lambda pair: pair[1],
            reverse=True,
        )

        ranked: list[RankedTriageItem] = []
        fixed_flagged = 0
        for idx, (item, sc) in enumerate(scored_pairs, start=1):
            base_resp = self._build_order_response(item, sc, per_row_ms)
            if base_resp.fixed_threshold_flag:
                fixed_flagged += 1
            ranked.append(
                RankedTriageItem(
                    **base_resp.model_dump(),
                    rank=idx,
                    capacity_selected=(idx <= budget_k),
                )
            )

        cutoff_score = ranked[budget_k - 1].risk_score if ranked else 0.0
        reduction = (
            ((fixed_flagged - budget_k) / fixed_flagged * 100.0)
            if fixed_flagged > 0
            else 0.0
        )

        return TriageBatchResponse(
            total_orders=total,
            capacity_pct=req.capacity_pct,
            capacity_budget_count=budget_k,
            fixed_threshold_flagged_count=fixed_flagged,
            alert_reduction_pct=round(reduction, 1),
            mean_risk_score=round(float(np.mean(scores)), 6),
            cutoff_score=round(cutoff_score, 6),
            inference_ms=round(ms, 3),
            ranked_orders=ranked,
        )

    def load_sample_shift_orders(self, limit: int = 36) -> list[CheckoutOrderRequest]:
        """Build a realistic multi-state daily shift batch (preferring real test_examples.csv)."""
        ex_path = self.rt.assets_dir / "examples" / "test_examples.csv"
        if ex_path.is_file():
            try:
                df = pd.read_csv(ex_path)
                req_cols = {
                    "item_count",
                    "price_total",
                    "freight_total",
                    "seller_count",
                    "product_count",
                    "promise_days",
                    "purchase_hour",
                    "purchase_weekday",
                    "purchase_month",
                    "customer_state",
                }
                if req_cols.issubset(set(df.columns)):
                    items: list[CheckoutOrderRequest] = []
                    for i, row in enumerate(df.head(limit).to_dict(orient="records"), start=1):
                        uf = str(row["customer_state"]).strip().upper()
                        if uf not in STATE_BY_UF:
                            continue
                        items.append(
                            CheckoutOrderRequest(
                                order_ref=f"OLIST-{i:03d}",
                                item_count=max(1, int(round(float(row["item_count"])))),
                                price_total=max(1.0, float(row["price_total"])),
                                freight_total=max(0.0, float(row["freight_total"])),
                                seller_count=max(1, int(round(float(row["seller_count"])))),
                                product_count=max(1, int(round(float(row["product_count"])))),
                                promise_days=max(1, min(120, int(round(float(row["promise_days"]))))),
                                purchase_hour=max(0, min(23, int(round(float(row["purchase_hour"]))))),
                                purchase_weekday=max(0, min(6, int(round(float(row["purchase_weekday"]))))),
                                purchase_month=max(1, min(12, int(round(float(row["purchase_month"]))))),
                                customer_state=uf,
                            )
                        )
                    if len(items) >= 10:
                        return items
            except Exception:
                pass

        rng = np.random.default_rng(54)
        states_weighted = [
            "SP", "SP", "SP", "SP", "RJ", "RJ", "MG", "MG", "BA", "BA",
            "RS", "PR", "SC", "ES", "CE", "PE", "DF", "GO", "PA", "MA",
            "AL", "SE", "AM", "MT", "MS", "RN", "PB",
        ]
        items = []
        for i in range(1, limit + 1):
            uf = str(rng.choice(states_weighted))
            item_cnt = int(rng.choice([1, 1, 1, 2, 2, 3, 4]))
            price = float(np.round(rng.lognormal(mean=4.8, sigma=0.75), 2))
            price = float(np.clip(price, 25.0, 1600.0))
            freight_base = 16.0 if uf == "SP" else (28.0 if uf in {"RJ", "MG", "PR", "SC"} else 46.0)
            freight = float(np.round(max(8.0, freight_base + rng.normal(6.0, 9.0) + item_cnt * 4.5), 2))
            promise = int(np.clip(round((14 if uf == "SP" else 24) + rng.normal(0, 6)), 6, 45))
            items.append(
                CheckoutOrderRequest(
                    order_ref=f"SHIFT-{i:03d}",
                    item_count=item_cnt,
                    price_total=price,
                    freight_total=freight,
                    seller_count=min(item_cnt, int(rng.choice([1, 1, 1, 2]))),
                    product_count=min(item_cnt, int(rng.choice([1, 1, 2, 3]))),
                    promise_days=promise,
                    purchase_hour=int(rng.integers(8, 23)),
                    purchase_weekday=int(rng.integers(0, 7)),
                    purchase_month=int(rng.choice([6, 7, 8])),
                    customer_state=uf,
                )
            )
        return items

    def load_analytics_overview(self) -> dict[str, Any]:
        rdir: Path = self.rt.reports_dir

        def read_json_opt(name: str) -> Any:
            p = rdir / name
            return json.loads(p.read_text(encoding="utf-8")) if p.is_file() else None

        def read_csv_opt(name: str) -> list[dict[str, Any]]:
            p = rdir / name
            if not p.is_file():
                return []
            return df_to_safe_records(pd.read_csv(p))

        return {
            "champion": read_json_opt("champion.json"),
            "test_metrics": read_json_opt("test_metrics.json"),
            "test_uncertainty": read_json_opt("test_uncertainty.json"),
            "split_summary": read_json_opt("split_summary.json"),
            "evaluation_protocol": read_json_opt("evaluation_protocol.json"),
            "export_verification": read_json_opt("export_verification.json"),
            "feature_contract": self.rt.contract or {
                "features": self.rt.feature_names,
                "forbidden": self.rt.forbidden_fields,
            },
            "validation_results": read_csv_opt("validation_results.csv"),
            "capacity_metrics": read_csv_opt("capacity_metrics.csv"),
            "state_error_analysis": read_csv_opt("state_error_analysis.csv"),
            "validation_importance": read_csv_opt("validation_importance.csv"),
            "rolling_validation": read_csv_opt("rolling_validation.csv"),
        }
