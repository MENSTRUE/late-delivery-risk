from fastapi import APIRouter, HTTPException, Query

from app.inference.model_loader import runtime
from app.inference.states import list_states_payload
from app.schemas.risk import (
    CheckoutOrderRequest,
    OrderRiskResponse,
    SensitivityResponse,
    TriageBatchRequest,
    TriageBatchResponse,
)
from app.services.risk_service import RiskService

router = APIRouter(prefix="/api/v1", tags=["risk"])
service = RiskService(runtime)


@router.get("/states")
def get_states() -> dict:
    states = list_states_payload()
    return {"count": len(states), "states": states}


@router.post("/predict", response_model=OrderRiskResponse)
def predict_order_risk(payload: CheckoutOrderRequest) -> OrderRiskResponse:
    if not runtime.is_loaded:
        raise HTTPException(status_code=503, detail="Model artifact is not loaded.")
    try:
        return service.predict_single(payload)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post("/predict/sensitivity", response_model=SensitivityResponse)
def predict_sensitivity(payload: CheckoutOrderRequest) -> SensitivityResponse:
    if not runtime.is_loaded:
        raise HTTPException(status_code=503, detail="Model artifact is not loaded.")
    try:
        return service.predict_sensitivity(payload)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.post("/triage/batch", response_model=TriageBatchResponse)
def triage_batch(payload: TriageBatchRequest) -> TriageBatchResponse:
    if not runtime.is_loaded:
        raise HTTPException(status_code=503, detail="Model artifact is not loaded.")
    try:
        return service.triage_batch(payload)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc


@router.get("/triage/sample", response_model=TriageBatchResponse)
def triage_sample_shift(
    capacity_pct: float = Query(default=5.0, ge=1.0, le=50.0),
    limit: int = Query(default=36, ge=10, le=100),
) -> TriageBatchResponse:
    if not runtime.is_loaded:
        raise HTTPException(status_code=503, detail="Model artifact is not loaded.")
    items = service.load_sample_shift_orders(limit=limit)
    return service.triage_batch(TriageBatchRequest(capacity_pct=capacity_pct, items=items))
