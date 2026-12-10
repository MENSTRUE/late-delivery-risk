import json
import math
import time
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd

from app.core.config import settings
from app.core.logging import logger

DEFAULT_FEATURES = [
    "item_count",
    "price_total",
    "freight_total",
    "seller_count",
    "product_count",
    "promise_days",
    "purchase_hour",
    "purchase_weekday",
    "purchase_month",
    "freight_ratio",
    "customer_state",
]

DEFAULT_FORBIDDEN = [
    "order_status",
    "order_approved_at",
    "order_delivered_carrier_date",
    "order_delivered_customer_date",
    "shipping_limit_date",
    "review_score",
    "payment_value",
]


def _safe_float(val: Any) -> float | None:
    if val is None:
        return None
    try:
        f = float(val)
        return None if (math.isnan(f) or math.isinf(f)) else f
    except (TypeError, ValueError):
        return None


def df_to_safe_records(df: pd.DataFrame) -> list[dict[str, Any]]:
    records: list[dict[str, Any]] = []
    for raw in df.to_dict(orient="records"):
        clean: dict[str, Any] = {}
        for k, v in raw.items():
            if isinstance(v, (float, np.floating)):
                clean[k] = None if (math.isnan(float(v)) or math.isinf(float(v))) else float(v)
            elif isinstance(v, (np.integer,)):
                clean[k] = int(v)
            elif pd.isna(v):
                clean[k] = None
            else:
                clean[k] = v
        records.append(clean)
    return records


class RiskModelRuntime:
    """Loads and serves the verified Day 54 champion.joblib pipeline."""

    def __init__(
        self,
        model_dir: Path | None = None,
        reports_dir: Path | None = None,
        assets_dir: Path | None = None,
    ) -> None:
        self.model_dir = Path(model_dir or settings.model_dir)
        self.reports_dir = Path(reports_dir or settings.reports_dir)
        self.assets_dir = Path(assets_dir or settings.assets_dir)

        self._model: Any = None
        self.contract: dict[str, Any] = {}
        self.feature_names: list[str] = list(DEFAULT_FEATURES)
        self.forbidden_fields: list[str] = list(DEFAULT_FORBIDDEN)
        self.champion_name: str = "logistic_base"
        self.fixed_threshold: float = 0.049348
        self.reference_scores_sorted: np.ndarray = np.array([], dtype=float)
        self.state_error_lookup: dict[str, dict[str, Any]] = {}
        self.loaded_at: float | None = None

    @property
    def is_loaded(self) -> bool:
        return self._model is not None

    def load(self) -> None:
        model_path = self.model_dir / "champion.joblib"
        if not model_path.is_file():
            raise FileNotFoundError(
                f"Missing {model_path}. Ensure verified Day 54 artifacts are placed in models/."
            )

        t0 = time.perf_counter()
        loaded = joblib.load(model_path)
        if isinstance(loaded, dict):
            self._model = (
                loaded.get("model")
                or loaded.get("pipeline")
                or loaded.get("estimator")
                or loaded.get("champion")
            )
            if self._model is None:
                raise RuntimeError("champion.joblib dict does not contain a model object.")
        else:
            self._model = loaded

        contract_path = self.model_dir / "feature_contract.json"
        if contract_path.is_file():
            self.contract = json.loads(contract_path.read_text(encoding="utf-8"))
            feats = self.contract.get("features")
            if isinstance(feats, list) and feats:
                self.feature_names = [str(f) for f in feats]
            forb = self.contract.get("forbidden") or self.contract.get("forbidden_columns")
            if isinstance(forb, list) and forb:
                self.forbidden_fields = [str(f) for f in forb]
            thr = _safe_float(
                self.contract.get("threshold")
                or self.contract.get("validation_f1_threshold")
                or self.contract.get("f1_threshold")
            )
            if thr is not None:
                self.fixed_threshold = thr

        if hasattr(self._model, "feature_names_in_"):
            self.feature_names = [str(c) for c in self._model.feature_names_in_]

        champ_path = self.reports_dir / "champion.json"
        if champ_path.is_file():
            champ = json.loads(champ_path.read_text(encoding="utf-8"))
            self.champion_name = str(
                champ.get("name") or champ.get("model") or champ.get("champion") or self.champion_name
            )
            thr_c = _safe_float(
                champ.get("threshold")
                or champ.get("val_threshold")
                or champ.get("f1_threshold")
                or champ.get("best_threshold")
            )
            if thr_c is not None:
                self.fixed_threshold = thr_c

        self._load_reference_scores()
        self._load_state_error_lookup()
        self.loaded_at = time.time()
        elapsed = (time.perf_counter() - t0) * 1000.0
        logger.info(
            "Loaded LateDelivery Risk champion=%s | features=%d | threshold=%.6f | ref_scores=%d in %.1f ms",
            self.champion_name,
            len(self.feature_names),
            self.fixed_threshold,
            len(self.reference_scores_sorted),
            elapsed,
        )

    def _load_reference_scores(self) -> None:
        pred_path = self.reports_dir / "test_predictions.csv"
        if not pred_path.is_file():
            self.reference_scores_sorted = np.array([], dtype=float)
            return
        df = pd.read_csv(pred_path)
        for col in ["score", "pred_proba", "y_score", "risk_score", "probability", "prob", "p_late"]:
            if col in df.columns:
                arr = pd.to_numeric(df[col], errors="coerce").dropna().to_numpy(dtype=float)
                self.reference_scores_sorted = np.sort(arr)
                return
        self.reference_scores_sorted = np.array([], dtype=float)

    def _load_state_error_lookup(self) -> None:
        state_path = self.reports_dir / "state_error_analysis.csv"
        if not state_path.is_file():
            self.state_error_lookup = {}
            return
        df = pd.read_csv(state_path)
        lookup: dict[str, dict[str, Any]] = {}
        state_col = "customer_state" if "customer_state" in df.columns else df.columns[0]
        for rec in df_to_safe_records(df):
            uf = str(rec.get(state_col, "")).strip().upper()
            if uf:
                lookup[uf] = rec
        self.state_error_lookup = lookup

    def score_dataframe(self, frame: pd.DataFrame) -> tuple[list[float], float]:
        if not self.is_loaded:
            raise RuntimeError("Model runtime is not loaded.")
        missing = [c for c in self.feature_names if c not in frame.columns]
        if missing:
            raise ValueError(f"Missing required model features: {missing}")

        ordered = frame[self.feature_names].copy()
        for col in ordered.columns:
            if col == "customer_state":
                ordered[col] = ordered[col].astype(str).str.upper()
            else:
                ordered[col] = pd.to_numeric(ordered[col], errors="raise").astype(float)

        t0 = time.perf_counter()
        if hasattr(self._model, "predict_proba"):
            probs = self._model.predict_proba(ordered)[:, 1]
        else:
            probs = self._model.predict(ordered)
        latency_ms = (time.perf_counter() - t0) * 1000.0
        return [float(x) for x in probs], latency_ms

    def percentile_and_tier(self, score: float) -> tuple[float | None, str]:
        if len(self.reference_scores_sorted) == 0:
            tier = "ABOVE_F1_THRESHOLD" if score >= self.fixed_threshold else "BELOW_F1_THRESHOLD"
            return None, tier
        idx = int(np.searchsorted(self.reference_scores_sorted, score, side="right"))
        pct = float(idx / len(self.reference_scores_sorted) * 100.0)
        top_pct = 100.0 - pct
        if top_pct <= 1.0:
            tier = "TOP_1_CRITICAL"
        elif top_pct <= 5.0:
            tier = "TOP_5_PRIORITY"
        elif top_pct <= 10.0:
            tier = "TOP_10_WATCH"
        elif top_pct <= 20.0:
            tier = "TOP_20_MONITOR"
        else:
            tier = "STANDARD_FLOW"
        return round(pct, 2), tier


runtime = RiskModelRuntime()
