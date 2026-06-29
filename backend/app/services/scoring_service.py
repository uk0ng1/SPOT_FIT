from __future__ import annotations

from dataclasses import dataclass
from math import log1p

from app.services.data_loader_service import VacantStore
from app.services.market_analysis_service import MarketAnalysisData


@dataclass(frozen=True)
class ScoreBreakdown:
  condition_score: int
  traffic_score: int
  target_score: int
  competition_score: int
  rent_score: int

  @property
  def final_score(self) -> int:
    return clamp(
      self.condition_score
      + self.traffic_score
      + self.target_score
      + self.competition_score
      + self.rent_score
    )


class ScoringService:
  def score(
    self,
    store: VacantStore,
    market: MarketAnalysisData,
    budget: float,
    area: float,
    floor: int | None,
    max_traffic: int,
    min_area: float | None = None,
    max_area: float | None = None,
  ) -> ScoreBreakdown:
    return ScoreBreakdown(
      condition_score=self._condition_score(store, budget, area, floor, min_area, max_area),
      traffic_score=self._traffic_score(market.total_visitors, max_traffic, market.competitor_count),
      target_score=self._target_score(market),
      competition_score=self._competition_score(market.competitor_count),
      rent_score=self._rent_score(store, budget),
    )

  def _condition_score(
    self,
    store: VacantStore,
    budget: float,
    area: float,
    floor: int | None,
    min_area: float | None = None,
    max_area: float | None = None,
  ) -> int:
    initial_cost = store.deposit + store.premium + store.rent
    budget_points = 12 if initial_cost <= budget else max(0, round(12 * (budget / max(initial_cost, 1))))

    if min_area is not None or max_area is not None:
      lower = min_area if min_area is not None else 0
      upper = max_area if max_area is not None else float("inf")
      if lower <= store.area <= upper:
        area_points = 10
      elif store.area < lower:
        area_gap_ratio = (lower - store.area) / max(lower, 1)
        area_points = round(max(0, 10 * (1 - area_gap_ratio)))
      else:
        area_gap_ratio = (store.area - upper) / max(upper, 1)
        area_points = round(max(0, 10 * (1 - area_gap_ratio)))
    elif area <= 0:
      area_points = 6
    else:
      area_gap_ratio = abs(store.area - area) / max(area, 1)
      area_points = round(max(0, 10 * (1 - area_gap_ratio)))

    if floor is None or store.floor is None:
      floor_points = 5
    elif store.floor == floor:
      floor_points = 8
    elif abs(store.floor - floor) == 1:
      floor_points = 5
    else:
      floor_points = 2

    return clamp(budget_points + area_points + floor_points, 0, 30)

  def _traffic_score(self, visitors: int, max_traffic: int, competitor_count: int) -> int:
    if max_traffic <= 0:
      return 0
    raw_score = (log1p(max(visitors, 0)) / log1p(max_traffic)) * 30
    return clamp(raw_score * competition_traffic_factor(competitor_count), 0, 30)

  def _target_score(self, market: MarketAnalysisData) -> int:
    age_points = min(12, market.target_age_ratio / 35 * 12)
    gender_points = min(8, market.target_gender_ratio / 65 * 8)
    return clamp(age_points + gender_points, 0, 20)

  def _competition_score(self, competitor_count: int) -> int:
    if competitor_count == 0:
      return 6
    if 1 <= competitor_count <= 8:
      return 10
    if 9 <= competitor_count <= 18:
      return 8
    if 19 <= competitor_count <= 30:
      return 5
    if 31 <= competitor_count <= 60:
      return 3
    if 61 <= competitor_count <= 100:
      return 1
    return 0

  def _rent_score(self, store: VacantStore, budget: float) -> int:
    monthly_burden = store.rent + store.maintenance_fee
    suggested_monthly_limit = max(1, budget * 0.025)
    if monthly_burden <= suggested_monthly_limit:
      return 10
    burden_ratio = monthly_burden / suggested_monthly_limit
    return clamp(10 - ((burden_ratio - 1) * 8), 0, 10)


def clamp(value: float, minimum: int = 0, maximum: int = 100) -> int:
  return max(minimum, min(maximum, round(value)))


def competition_traffic_factor(competitor_count: int) -> float:
  if competitor_count <= 18:
    return 1.0
  if competitor_count <= 30:
    return 0.9
  if competitor_count <= 60:
    return 0.7
  if competitor_count <= 100:
    return 0.45
  return 0.3
