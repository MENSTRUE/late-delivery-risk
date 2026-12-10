from fastapi import APIRouter

from app.inference.model_loader import runtime
from app.services.risk_service import RiskService

router = APIRouter(prefix="/api/v1/analytics", tags=["analytics"])
service = RiskService(runtime)


@router.get("/overview")
def analytics_overview() -> dict:
    return service.load_analytics_overview()
