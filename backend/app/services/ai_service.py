import os

from app.schemas.models import AiSummaryRequest, AiSummaryResult


def fallback_summary(payload: AiSummaryRequest) -> str:
  listing = payload.listing
  recommendation = payload.recommendation or {}
  bep = payload.bepResult or {}

  dong = listing.get("dong") or listing.get("location") or "해당 지역"
  property_type = listing.get("propertyType") or listing.get("type") or "상가 매물"
  grade = listing.get("commercialGrade") or listing.get("grade") or "미확인"
  rent = listing.get("rent")
  score = recommendation.get("score")
  grade_text = recommendation.get("grade")
  bep_customers = bep.get("bepCustomersPerDay")

  parts = [
    f"가상데이터 기반 분석 결과, 이 매물은 {dong}에 위치한 {property_type}로 {payload.businessType} 업종 검토에 활용할 수 있습니다.",
    f"상권등급은 {grade}이며 월세는 {rent}만원 수준으로, 예산과 운영비를 함께 비교해보는 것이 좋습니다.",
  ]
  if score is not None:
    parts.append(f"추천 점수는 {score}점으로 {grade_text or '조건 적합도'} 평가를 받았습니다.")
  if bep_customers is not None:
    parts.append(f"손익분기점 기준으로는 하루 약 {bep_customers}명의 고객 확보가 필요합니다.")
  return " ".join(parts)


def generate_location_summary(payload: AiSummaryRequest) -> AiSummaryResult:
  # Backend-only final report generation. This does not perform recommendation;
  # it turns selected listing, rule-based score, and BEP results into natural language.
  gemini_api_key = os.getenv("GEMINI_API_KEY")
  if not gemini_api_key:
    return AiSummaryResult(summary=fallback_summary(payload))

  try:
    # Placeholder for an optional Gemini call. The project remains functional
    # without adding a frontend key or a hard dependency on an AI SDK.
    return AiSummaryResult(summary=fallback_summary(payload))
  except Exception:
    return AiSummaryResult(summary=fallback_summary(payload))
