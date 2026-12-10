from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.inference.states import VALID_UF_CODES


class CheckoutOrderRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    item_count: int = Field(default=1, ge=1, le=50, description="Number of line items in order")
    price_total: float = Field(default=149.90, gt=0.0, le=50000.0, description="Order merchandise total (BRL)")
    freight_total: float = Field(default=24.50, ge=0.0, le=5000.0, description="Total shipping fee (BRL)")
    seller_count: int = Field(default=1, ge=1, le=20, description="Distinct sellers fulfilling the order")
    product_count: int = Field(default=1, ge=1, le=50, description="Distinct product SKUs in order")
    promise_days: int = Field(default=16, ge=1, le=120, description="Promised delivery window in calendar days")
    purchase_hour: int = Field(default=14, ge=0, le=23, description="Local checkout hour (0..23)")
    purchase_weekday: int = Field(default=2, ge=0, le=6, description="Day of week (0=Mon .. 6=Sun)")
    purchase_month: int = Field(default=7, ge=1, le=12, description="Checkout calendar month (1..12)")
    customer_state: str = Field(default="SP", min_length=2, max_length=2, description="Brazilian UF state code")
    order_ref: str | None = Field(default=None, max_length=48, description="Optional UI display tag (not fed to ML)")

    @field_validator("customer_state")
    @classmethod
    def validate_uf(cls, v: str) -> str:
        uf = v.strip().upper()
        if uf not in VALID_UF_CODES:
            raise ValueError(f"Unsupported Brazilian UF code '{v}'. Must be one of 27 valid UF codes.")
        return uf

    @property
    def freight_ratio(self) -> float:
        denom = self.price_total + self.freight_total
        return float(self.freight_total / denom) if denom > 0 else 0.0


class OrderRiskResponse(BaseModel):
    order_ref: str | None = None
    customer_state: str
    state_name: str
    region: str
    risk_score: float
    cohort_percentile: float | None
    triage_tier: str
    fixed_threshold: float
    fixed_threshold_flag: bool
    freight_ratio: float
    promise_days: int
    price_total: float
    freight_total: float
    item_count: int
    seller_count: int
    product_count: int
    purchase_hour: int
    purchase_weekday: int
    purchase_month: int
    state_historical_error: dict | None
    model_name: str
    inference_ms: float
    score_disclosure: str


class SensitivityPoint(BaseModel):
    promise_days: int
    risk_score: float
    cohort_percentile: float | None
    triage_tier: str


class StateRiskPoint(BaseModel):
    uf: str
    name: str
    region: str
    col: int
    row: int
    risk_score: float
    cohort_percentile: float | None
    triage_tier: str
    historical_error_rate: float | None
    historical_late_rate: float | None
    historical_n: int | None


class SensitivityResponse(BaseModel):
    promise_curve: list[SensitivityPoint]
    state_radar: list[StateRiskPoint]
    highest_risk_state: StateRiskPoint
    lowest_risk_state: StateRiskPoint
    inference_ms: float


class TriageBatchRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    capacity_pct: float = Field(default=5.0, ge=1.0, le=50.0, description="Daily ops review capacity budget (%)")
    items: list[CheckoutOrderRequest] = Field(..., min_length=1, max_length=200)


class RankedTriageItem(OrderRiskResponse):
    rank: int
    capacity_selected: bool


class TriageBatchResponse(BaseModel):
    total_orders: int
    capacity_pct: float
    capacity_budget_count: int
    fixed_threshold_flagged_count: int
    alert_reduction_pct: float
    mean_risk_score: float
    cutoff_score: float
    inference_ms: float
    ranked_orders: list[RankedTriageItem]
