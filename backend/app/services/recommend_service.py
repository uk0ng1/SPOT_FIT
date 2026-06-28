from app.schemas.models import ListingInput, RecommendRequest, RecommendResult


GRADE_SCORE = {
  "S": 25,
  "A": 25,
  "B": 18,
  "C": 10,
  "D": 5,
}


def clamp(value: float, minimum: int = 0, maximum: int = 100) -> int:
  return max(minimum, min(maximum, round(value)))


def grade_label(score: int) -> str:
  if score >= 85:
    return "매우 적합"
  if score >= 70:
    return "적합"
  if score >= 55:
    return "보통"
  if score >= 40:
    return "주의 필요"
  return "부적합"


def contains_floor_one(property_type: str | None) -> bool:
  text = property_type or ""
  return "1층" in text or "코너" in text


def budget_score(value: float | None, budget: float | None, max_score: float) -> tuple[float, str | None]:
  if budget is None or value is None:
    return max_score * 0.65, None
  if value <= budget:
    return max_score, "예산 범위 안에 들어옵니다."
  over_ratio = (value - budget) / max(budget, 1)
  return max(0, max_score * (1 - over_ratio)), "예산을 초과해 비용 검토가 필요합니다."


def business_score(payload: RecommendRequest, listing: ListingInput) -> tuple[float, list[str]]:
  business_type = payload.businessType.lower()
  property_type = listing.propertyType or ""
  area = listing.areaPyeong or 0
  grade = listing.commercialGrade or ""
  score = 10.0
  reasons: list[str] = []

  if "카페" in business_type:
    score = 6
    if contains_floor_one(property_type):
      score += 6
      reasons.append("카페 운영에 유리한 1층 또는 코너형 매물입니다.")
    if 10 <= area <= 30:
      score += 6
      reasons.append("카페 창업에 부담이 적은 면적대입니다.")
    if grade in ["S", "A", "B"]:
      score += 3
  elif "외식" in business_type or "음식" in business_type:
    score = 5
    if area >= 15:
      score += 6
      reasons.append("외식업 운영에 필요한 면적을 확보했습니다.")
    if contains_floor_one(property_type):
      score += 5
    if listing.parking:
      score += 4
  elif "미용" in business_type or "뷰티" in business_type or "네일" in business_type:
    score = 6
    if 8 <= area <= 25:
      score += 6
      reasons.append("뷰티 업종에 효율적인 중소형 면적입니다.")
    if (listing.rent or 0) <= (payload.budgetRent or 120):
      score += 4
    if grade in ["S", "A", "B"]:
      score += 4
  elif "소매" in business_type or "판매" in business_type:
    score = 6
    if contains_floor_one(property_type):
      score += 6
    if area >= 10:
      score += 4
    if grade in ["S", "A", "B"]:
      score += 4

  return min(score, 20), reasons


def area_score(payload: RecommendRequest, listing: ListingInput) -> tuple[float, str | None]:
  area = listing.areaPyeong
  if area is None or (payload.minArea is None and payload.maxArea is None):
    return 6, None
  if payload.minArea is not None and area < payload.minArea:
    return max(0, 10 - (payload.minArea - area)), "희망 최소 면적보다 작습니다."
  if payload.maxArea is not None and area > payload.maxArea:
    return max(0, 10 - (area - payload.maxArea)), "희망 최대 면적보다 큽니다."
  return 10, "희망 면적 조건에 맞습니다."


def parking_score(payload: RecommendRequest, listing: ListingInput) -> tuple[float, str | None]:
  if payload.needParking is True:
    if listing.parking:
      return 10, "주차 가능 조건을 충족합니다."
    return 3, "주차가 필요한 조건이지만 주차가 어렵습니다."
  return 7, None


def cost_score(listing: ListingInput) -> tuple[float, str | None]:
  premium = listing.premium or 0
  maintenance = listing.maintenanceFee or 0
  score = 5
  if premium == 0:
    return score, "권리금이 없어 초기 부담이 낮습니다."
  if premium > 2000:
    score -= 2
  if maintenance > 25:
    score -= 1
  return max(0, score), None


def score_listing(payload: RecommendRequest, listing: ListingInput) -> RecommendResult:
  reasons: list[str] = []
  rent_score, rent_reason = budget_score(listing.rent, payload.budgetRent, 15)
  deposit_score, deposit_reason = budget_score(listing.deposit, payload.budgetDeposit, 15)
  for reason in [rent_reason, deposit_reason]:
    if reason and reason not in reasons:
      reasons.append(reason)

  grade_score = GRADE_SCORE.get((listing.commercialGrade or "").upper(), 10)
  if grade_score >= 18:
    reasons.append(f"상권등급이 {listing.commercialGrade}등급으로 양호합니다.")

  industry_score, industry_reasons = business_score(payload, listing)
  reasons.extend(industry_reasons)

  area_points, area_reason = area_score(payload, listing)
  if area_reason:
    reasons.append(area_reason)

  parking_points, parking_reason = parking_score(payload, listing)
  if parking_reason:
    reasons.append(parking_reason)

  cost_points, cost_reason = cost_score(listing)
  if cost_reason:
    reasons.append(cost_reason)

  score = clamp(rent_score + deposit_score + grade_score + industry_score + area_points + parking_points + cost_points)
  if len(reasons) < 2:
    reasons.append("입력 조건과 매물 기본 정보가 전반적으로 균형을 이룹니다.")
    reasons.append("상세 비용과 예상 수요를 함께 검토하는 것이 좋습니다.")

  return RecommendResult(id=listing.id, score=score, grade=grade_label(score), reasons=reasons[:4])


def calculate_recommendations(payload: RecommendRequest) -> list[RecommendResult]:
  results = [score_listing(payload, listing) for listing in payload.listings]
  return sorted(results, key=lambda result: result.score, reverse=True)[:10]
