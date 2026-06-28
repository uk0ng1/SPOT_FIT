from fastapi import APIRouter

from app.schemas.models import AiSummaryRequest, AiSummaryResult
from app.services.ai_service import generate_location_summary

router = APIRouter(prefix="/api/ai", tags=["ai-summary"])


@router.post("/location-summary", response_model=AiSummaryResult)
def location_summary(payload: AiSummaryRequest) -> AiSummaryResult:
  return generate_location_summary(payload)
