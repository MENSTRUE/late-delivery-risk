from fastapi import APIRouter

from app.inference.model_loader import runtime

router = APIRouter(tags=["health"])


@router.get("/health")
def health_check() -> dict:
    return {
        "status": "ok" if runtime.is_loaded else "degraded",
        "model_loaded": runtime.is_loaded,
        "champion_name": runtime.champion_name,
        "feature_count": len(runtime.feature_names),
        "fixed_threshold": round(runtime.fixed_threshold, 6),
        "reference_cohort_size": int(len(runtime.reference_scores_sorted)),
        "state_error_rows": len(runtime.state_error_lookup),
    }
