from __future__ import annotations

import math
from dataclasses import dataclass

from app.services.data_loader_service import (
  SalesRecord,
  TrafficRecord,
  VacantStore,
  get_data_loader,
  normalize_district,
  traffic_grid_key,
)


RADIUS_METERS = 500
EARTH_RADIUS_METERS = 6_371_000


@dataclass(frozen=True)
class SalesInfoData:
  industry: str
  sales_amount: str
  basis_date: str
  sales_level: str


@dataclass(frozen=True)
class MarketAnalysisData:
  radius: int
  total_visitors: int
  target_gender_ratio: float
  target_age_ratio: float
  competitor_count: int
  district: str
  nearby_count: int
  sales_info: SalesInfoData | None


class MarketAnalysisService:
  def __init__(self) -> None:
    self.loader = get_data_loader()

  def analyze(self, store: VacantStore, industry: str, target: str, radius: int = RADIUS_METERS) -> MarketAnalysisData:
    self.loader.load_all()
    nearby = self._records_within_radius(store, radius)
    total_visitors = total_average_visitors(nearby)
    target_gender_ratio = weighted_average(
      nearby,
      lambda record: gender_ratio(record, target),
      lambda record: record.visitors,
    )
    target_age_ratio = weighted_average(
      nearby,
      lambda record: age_ratio(record, target),
      lambda record: record.visitors,
    )
    competitor_count = len(unique_competitors(nearby, industry))
    sales_info = self._find_sales_info(store.district, industry)

    return MarketAnalysisData(
      radius=radius,
      total_visitors=total_visitors,
      target_gender_ratio=round(target_gender_ratio, 1),
      target_age_ratio=round(target_age_ratio, 1),
      competitor_count=competitor_count,
      district=store.district,
      nearby_count=len(nearby),
      sales_info=sales_info,
    )

  def traffic_totals_by_store(self, stores: list[VacantStore], radius: int = RADIUS_METERS) -> dict[str, int]:
    self.loader.load_all()
    return {store.id: sum(record.visitors for record in self._records_within_radius(store, radius)) for store in stores}

  def _records_within_radius(self, store: VacantStore, radius: int) -> list[TrafficRecord]:
    lat_delta = radius / 111_320
    lng_delta = radius / max(1, 111_320 * math.cos(math.radians(store.lat)))
    min_lat, max_lat = store.lat - lat_delta, store.lat + lat_delta
    min_lng, max_lng = store.lng - lng_delta, store.lng + lng_delta

    matches: list[TrafficRecord] = []
    base_lat_key, base_lng_key = traffic_grid_key(store.lat, store.lng)
    candidate_records: list[TrafficRecord] = []
    for lat_key in range(base_lat_key - 6, base_lat_key + 7):
      for lng_key in range(base_lng_key - 6, base_lng_key + 7):
        candidate_records.extend(self.loader.traffic_grid.get((lat_key, lng_key), []))

    for record in candidate_records:
      if not (min_lat <= record.lat <= max_lat and min_lng <= record.lng <= max_lng):
        continue
      if haversine_meters(store.lat, store.lng, record.lat, record.lng) <= radius:
        matches.append(record)
    return matches

  def _find_sales_info(self, district: str, industry: str) -> SalesInfoData | None:
    target_district = normalize_district(district)
    target_category = map_sales_category(industry)
    candidates = [
      record for record in self.loader.sales_records
      if record.district == target_district and record.industry == target_category
    ]
    if not candidates:
      candidates = [record for record in self.loader.sales_records if record.district == target_district]
    if not candidates:
      return None
    selected = max(candidates, key=lambda record: (record.basis_date, record.sales_numeric_hint))
    return SalesInfoData(
      industry=selected.industry,
      sales_amount=selected.sales_amount,
      basis_date=selected.basis_date,
      sales_level=selected.sales_level,
    )


def haversine_meters(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
  phi1 = math.radians(lat1)
  phi2 = math.radians(lat2)
  delta_phi = math.radians(lat2 - lat1)
  delta_lambda = math.radians(lng2 - lng1)
  a = math.sin(delta_phi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2) ** 2
  return EARTH_RADIUS_METERS * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def weighted_average(records: list[TrafficRecord], value_getter, weight_getter) -> float:
  weighted_sum = 0.0
  total_weight = 0.0
  for record in records:
    weight = max(0, weight_getter(record))
    weighted_sum += value_getter(record) * weight
    total_weight += weight
  if total_weight == 0:
    return 0.0
  return weighted_sum / total_weight


def gender_ratio(record: TrafficRecord, target: str) -> float:
  if "여" in target:
    return record.female_ratio
  if "남" in target:
    return record.male_ratio
  return max(record.female_ratio, record.male_ratio)


def age_ratio(record: TrafficRecord, target: str) -> float:
  if "가족" in target:
    return min(100.0, record.thirties_ratio + record.forties_ratio + record.fifties_plus_ratio)
  if "10" in target:
    return record.teen_ratio
  if "20" in target:
    return record.twenties_ratio
  if "30" in target:
    return record.thirties_ratio
  if "40" in target:
    return record.forties_ratio
  if "50" in target:
    return record.fifties_plus_ratio
  return max(record.teen_ratio, record.twenties_ratio, record.thirties_ratio, record.forties_ratio, record.fifties_plus_ratio)


def unique_competitors(records: list[TrafficRecord], industry: str) -> set[str]:
  normalized = normalize_industry(industry)
  return {
    record.name or f"{record.lat},{record.lng}"
    for record in records
    if normalize_industry(record.industry) == normalized
  }


def total_average_visitors(records: list[TrafficRecord]) -> int:
  by_place: dict[str, list[int]] = {}
  for record in records:
    key = record.name or f"{record.industry}:{record.lat:.6f}:{record.lng:.6f}"
    by_place.setdefault(key, []).append(record.visitors)
  return round(sum(sum(values) / len(values) for values in by_place.values()))


def normalize_industry(industry: str) -> str:
  text = industry.strip()
  if "카페" in text or "커피" in text:
    return "카페"
  if "음식" in text or "식당" in text or "외식" in text:
    return "음식점"
  if "미용" in text or "뷰티" in text or "네일" in text:
    return "이미용업"
  if "소매" in text or "판매" in text or "의류" in text:
    return "의류판매"
  if "편의" in text:
    return "편의점"
  return text


def map_sales_category(industry: str) -> str:
  normalized = normalize_industry(industry)
  if normalized in {"카페", "음식점"}:
    return "음식"
  if normalized in {"의류판매", "편의점"}:
    return "소매"
  if normalized == "이미용업":
    return "수리·개인"
  return "소매"
