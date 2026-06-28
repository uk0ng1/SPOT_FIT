from fastapi import APIRouter, HTTPException

from app.schemas.models import RecommendRequest, RecommendResult
from app.services.recommend_service import calculate_recommendations

router = APIRouter(prefix="/api", tags=["recommend"])


@router.post("/recommend", response_model=list[RecommendResult])
def recommend_locations(payload: RecommendRequest) -> list[RecommendResult]:
  try:
    return calculate_recommendations(payload)
  except Exception as exc:
    raise HTTPException(status_code=500, detail="추천 점수 계산 중 오류가 발생했습니다.") from exc
