from fastapi import APIRouter, HTTPException

from app.schemas.models import BepRequest, BepResult
from app.services.simulation_service import calculate_bep

router = APIRouter(prefix="/api/simulation", tags=["simulation"])


@router.post("/bep", response_model=BepResult)
def bep(payload: BepRequest) -> BepResult:
  try:
    return calculate_bep(payload)
  except ValueError as exc:
    raise HTTPException(status_code=400, detail=str(exc)) from exc
  except Exception as exc:
    raise HTTPException(status_code=500, detail="손익분기점 계산 중 오류가 발생했습니다.") from exc
