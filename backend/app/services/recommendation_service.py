from __future__ import annotations

from app.schemas.models import (
  LocationRecommendationResult,
  MarketAnalysisResult,
  RecommendationScores,
  SalesInfo,
)
from app.services.data_loader_service import VacantStore, get_data_loader
from app.services.market_analysis_service import MarketAnalysisData, MarketAnalysisService
from app.services.scoring_service import ScoreBreakdown, ScoringService


class RecommendationService:
  def __init__(self) -> None:
    self.loader = get_data_loader()
    self.market_analysis_service = MarketAnalysisService()
    self.scoring_service = ScoringService()

  def recommend(
    self,
    industry: str,
    budget: float,
    target: str,
    area: float,
    floor: int | None,
    min_area: float | None = None,
    max_area: float | None = None,
  ) -> list[LocationRecommendationResult]:
    self.loader.load_all()
    stores = self.loader.vacant_stores
    market_by_store = {
      store.id: self.market_analysis_service.analyze(store, industry, target)
      for store in stores
    }
    max_traffic = max((market.total_visitors for market in market_by_store.values()), default=0)

    results: list[tuple[VacantStore, MarketAnalysisData, ScoreBreakdown]] = []
    for store in stores:
      market = market_by_store[store.id]
      scores = self.scoring_service.score(store, market, budget, area, floor, max_traffic, min_area, max_area)
      results.append((store, market, scores))

    sorted_results = sorted(results, key=lambda item: item[2].final_score, reverse=True)
    return [
      LocationRecommendationResult(
        storeId=store.id,
        storeName=store.name,
        score=scores.final_score,
        rank=index + 1,
        scores=RecommendationScores(
          conditionScore=scores.condition_score,
          trafficScore=scores.traffic_score,
          targetScore=scores.target_score,
          competitionScore=scores.competition_score,
          rentScore=scores.rent_score,
        ),
        reasons=build_reasons(store, market, scores, industry, target),
        marketAnalysis=to_market_response(market),
      )
      for index, (store, market, scores) in enumerate(sorted_results)
    ]


def build_reasons(
  store: VacantStore,
  market: MarketAnalysisData,
  scores: ScoreBreakdown,
  industry: str,
  target: str,
) -> list[str]:
  reasons: list[str] = []
  if market.target_age_ratio >= 25 or market.target_gender_ratio >= 55:
    reasons.append(f"{target} 비율이 높습니다.")
  if scores.traffic_score >= 22:
    reasons.append("반경 500m 내 이용자 수가 많습니다.")
  elif scores.traffic_score >= 12:
    reasons.append("반경 500m 내 기본 유동인구가 확인됩니다.")

  if scores.competition_score >= 8:
    reasons.append(f"주변 {industry} 경쟁 강도가 적절합니다.")
  elif market.competitor_count == 0:
    reasons.append(f"반경 내 동일 업종은 적지만 수요 검증이 추가로 필요합니다.")
  else:
    reasons.append(f"주변 {industry} 경쟁업체가 많아 차별화가 필요합니다.")

  if store.area >= 100:
    if "음식" in industry:
      reasons.append("대형 음식점 운영에 적합한 넓은 전용면적을 갖추고 있습니다.")
    elif "카페" in industry:
      reasons.append("대형 카페나 베이커리 카페로 검토할 수 있는 넓은 면적입니다.")
    elif "기타" in industry:
      reasons.append("학원, 피트니스, 키즈카페 등 체류형 업종에 활용 가능한 규모입니다.")
    else:
      reasons.append("100평 이상 대형 매장 운영을 검토할 수 있는 규모입니다.")
  elif store.area >= 50:
    reasons.append("선택한 희망 규모와 유사한 중대형 면적대의 매물입니다.")
  elif store.area <= 20:
    reasons.append("소형 매장 운영에 적합한 임대료와 면적 조건입니다.")

  if scores.condition_score >= 24:
    reasons.append("예산, 면적, 층수 조건과 잘 맞습니다.")
  elif scores.condition_score >= 15:
    reasons.append("일부 조건은 맞지만 면적 또는 층수 확인이 필요합니다.")

  if scores.rent_score >= 8:
    reasons.append("예산 범위 내 임대료 부담이 낮은 편입니다.")

  if market.sales_info:
    reasons.append(f"해당 읍면동의 {market.sales_info.industry} 매출 규모가 {market.sales_info.sales_level} 수준입니다.")

  fallback_reasons = [
    "입력 조건을 기준으로 모든 공실 후보와 비교해 산정한 추천 결과입니다.",
    "반경 500m 상권 데이터와 매물 조건을 함께 반영했습니다.",
    "세부 점수와 상권 분석 정보를 확인해 최종 입지를 검토할 수 있습니다.",
  ]
  for reason in fallback_reasons:
    if len(reasons) >= 3:
      break
    if reason not in reasons:
      reasons.append(reason)

  return reasons[:5]


def to_market_response(market: MarketAnalysisData) -> MarketAnalysisResult:
  sales_info = None
  if market.sales_info:
    sales_info = SalesInfo(
      industry=market.sales_info.industry,
      salesAmount=market.sales_info.sales_amount,
      basisDate=market.sales_info.basis_date,
      salesLevel=market.sales_info.sales_level,
    )
  return MarketAnalysisResult(
    radius=market.radius,
    totalVisitors=market.total_visitors,
    targetGenderRatio=market.target_gender_ratio,
    targetAgeRatio=market.target_age_ratio,
    competitorCount=market.competitor_count,
    district=market.district,
    salesInfo=sales_info,
  )
