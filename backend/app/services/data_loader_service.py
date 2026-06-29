from __future__ import annotations

import csv
import hashlib
import os
import pickle
import re
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path


PROJECT_ROOT = Path(__file__).resolve().parents[3]
DOWNLOADS_DIR = Path.home() / "Downloads"
CACHE_DIR = Path(__file__).resolve().parents[2] / ".cache"
# 배포 환경(Cloud Run 등)에는 ~/Downloads 원본이 없으므로, 미리 만들어 둔 번들
# 데이터(backend/data/, build_deploy_data.py로 생성)를 fallback으로 쓴다.
BUNDLED_DATA_DIR = Path(__file__).resolve().parents[2] / "data"


@dataclass(frozen=True)
class TrafficRecord:
  name: str
  date: str
  industry: str
  lat: float
  lng: float
  sido: str
  sigungu: str
  district: str
  visitors: int
  male_ratio: float
  female_ratio: float
  teen_ratio: float
  twenties_ratio: float
  thirties_ratio: float
  forties_ratio: float
  fifties_plus_ratio: float
  data_basis_date: str


@dataclass(frozen=True)
class SalesRecord:
  district: str
  industry: str
  basis_date: str
  sales_amount: str
  sales_numeric_hint: float
  sales_level: str


@dataclass(frozen=True)
class VacantStore:
  id: str
  name: str
  lat: float
  lng: float
  district: str
  address: str
  deposit: float
  rent: float
  maintenance_fee: float
  premium: float
  area: float
  floor: int | None
  property_type: str
  status: str


class DataLoaderService:
  def __init__(self) -> None:
    self.traffic_records: list[TrafficRecord] = []
    self.traffic_grid: dict[tuple[int, int], list[TrafficRecord]] = {}
    self.sales_records: list[SalesRecord] = []
    self.vacant_stores: list[VacantStore] = []
    self._loaded = False

  def load_all(self) -> None:
    if self._loaded:
      return
    self.traffic_records = self._load_aggregated_traffic_records()
    self.traffic_grid = build_traffic_grid(self.traffic_records)
    self.sales_records = self._load_sales_records()
    self.vacant_stores = self._load_vacant_stores()
    self._loaded = True

  def _load_aggregated_traffic_records(self) -> list[TrafficRecord]:
    try:
      path = self._resolve_path(
        "TRAFFIC_CSV_PATH",
        [
          DOWNLOADS_DIR / "강원특별자치도 춘천시_관광지 및 상권 정밀 위치기반 이용자 실태 현황_20211221 (1).csv",
          DOWNLOADS_DIR / "강원특별자치도 춘천시_관광지 및 상권 정밀 위치기반 이용자 실태 현황_20211221.csv",
        ],
      )
    except FileNotFoundError:
      bundled = BUNDLED_DATA_DIR / "traffic_aggregated.pkl"
      if not bundled.exists():
        raise
      with bundled.open("rb") as file:
        return pickle.load(file)

    cached = load_cache(path, "traffic_aggregated")
    if cached is not None:
      return cached
    aggregated = aggregate_traffic_records(self._load_traffic_records(path))
    save_cache(path, "traffic_aggregated", aggregated)
    return aggregated

  def _load_traffic_records(self, path: Path) -> list[TrafficRecord]:
    records: list[TrafficRecord] = []
    with path.open("r", encoding="cp949", newline="") as file:
      for row in csv.DictReader(file):
        lat = to_float(row.get("위도"))
        lng = to_float(row.get("경도"))
        if lat == 0 or lng == 0:
          continue
        records.append(
          TrafficRecord(
            name=row.get("상호명", "").strip(),
            date=row.get("날짜", "").strip(),
            industry=row.get("업종", "").strip(),
            lat=lat,
            lng=lng,
            sido=row.get("시도", "").strip(),
            sigungu=row.get("시군구", "").strip(),
            district=row.get("읍면동", "").strip(),
            visitors=max(0, int(to_float(row.get("이용자수")))),
            male_ratio=clamp_ratio(to_float(row.get("남성비율"))),
            female_ratio=clamp_ratio(to_float(row.get("여성비율"))),
            teen_ratio=clamp_ratio(to_float(row.get("10대비율"))),
            twenties_ratio=clamp_ratio(to_float(row.get("20대비율"))),
            thirties_ratio=clamp_ratio(to_float(row.get("30대비율"))),
            forties_ratio=clamp_ratio(to_float(row.get("40대비율"))),
            fifties_plus_ratio=clamp_ratio(to_float(row.get("50대이상비율"))),
            data_basis_date=row.get("데이터기준일", "").strip(),
          )
        )
    return records

  def _load_sales_records(self) -> list[SalesRecord]:
    try:
      path = self._resolve_path(
        "SALES_CSV_PATH",
        [
          DOWNLOADS_DIR / "강원특별자치도 춘천시_상권 매출현황_20230701 (1).csv",
          DOWNLOADS_DIR / "강원특별자치도 춘천시_상권 매출현황_20230701.csv",
        ],
      )
    except FileNotFoundError:
      path = BUNDLED_DATA_DIR / "sales.csv"
      if not path.exists():
        raise

    records: list[SalesRecord] = []
    with path.open("r", encoding="cp949", newline="") as file:
      for row in csv.DictReader(file):
        raw_amount = row.get("매출액", "").strip()
        numeric_hint = parse_sales_hint(raw_amount)
        records.append(
          SalesRecord(
            district=normalize_district(row.get("읍면동", "")),
            industry=row.get("업종구분", "").strip(),
            basis_date=row.get("기준일자", "").strip(),
            sales_amount=raw_amount or "자료 없음",
            sales_numeric_hint=numeric_hint,
            sales_level=sales_level(numeric_hint),
          )
        )
    return records

  def _load_vacant_stores(self) -> list[VacantStore]:
    path = self._resolve_path(
      "VACANT_STORE_CSV_PATH",
      [
        PROJECT_ROOT / "춘천_상가부동산_매물_가상데이터_202606.csv",
        BUNDLED_DATA_DIR / "vacant_stores.csv",
      ],
    )
    stores: list[VacantStore] = []
    with path.open("r", encoding="utf-8-sig", newline="") as file:
      for row in csv.DictReader(file):
        lat = to_float(row.get("위도"))
        lng = to_float(row.get("경도"))
        if lat == 0 or lng == 0:
          continue
        status = row.get("매물상태", "").strip()
        if status != "공실":
          continue
        property_type = row.get("매물유형", "").strip()
        district = normalize_district(row.get("행정동", ""))
        stores.append(
          VacantStore(
            id=row.get("매물ID", "").strip(),
            name=f"{district} {property_type}".strip(),
            lat=lat,
            lng=lng,
            district=district,
            address=row.get("도로명주소", "").strip(),
            deposit=to_float(row.get("보증금_만원")),
            rent=to_float(row.get("월세_만원")),
            maintenance_fee=to_float(row.get("관리비_만원")),
            premium=to_float(row.get("권리금_만원")),
            area=to_float(row.get("전용면적_평")),
            floor=parse_floor(property_type),
            property_type=property_type,
            status=status,
          )
        )
    return stores

  @staticmethod
  def _resolve_path(env_key: str, candidates: list[Path]) -> Path:
    configured = os.getenv(env_key)
    if configured:
      path = Path(configured)
      if path.exists():
        return path
    for path in candidates:
      if path.exists():
        return path
    raise FileNotFoundError(f"{env_key}에 해당하는 CSV 파일을 찾을 수 없습니다.")


def cache_file_for(source: Path, label: str) -> Path:
  digest = hashlib.sha1(str(source).encode("utf-8")).hexdigest()[:16]
  return CACHE_DIR / f"{label}_{digest}.pkl"


def load_cache(source: Path, label: str) -> list | None:
  cache_file = cache_file_for(source, label)
  if not cache_file.exists():
    return None
  stat = source.stat()
  try:
    with cache_file.open("rb") as file:
      payload = pickle.load(file)
  except (pickle.UnpicklingError, EOFError, AttributeError, ImportError):
    return None
  if payload.get("mtime_ns") != stat.st_mtime_ns or payload.get("size") != stat.st_size:
    return None
  return payload.get("records")


def save_cache(source: Path, label: str, records: list) -> None:
  CACHE_DIR.mkdir(parents=True, exist_ok=True)
  stat = source.stat()
  cache_file = cache_file_for(source, label)
  with cache_file.open("wb") as file:
    pickle.dump({"mtime_ns": stat.st_mtime_ns, "size": stat.st_size, "records": records}, file)


def to_float(value: str | None) -> float:
  if value is None:
    return 0.0
  cleaned = str(value).replace(",", "").strip()
  if not cleaned:
    return 0.0
  match = re.search(r"-?\d+(?:\.\d+)?", cleaned)
  if not match:
    return 0.0
  try:
    return float(match.group(0))
  except ValueError:
    return 0.0


def clamp_ratio(value: float) -> float:
  return max(0.0, min(100.0, value))


def normalize_district(value: str | None) -> str:
  text = (value or "").strip()
  if not text:
    return ""
  return text.split()[0]


def parse_floor(property_type: str) -> int | None:
  if "지하" in property_type:
    return -1
  if "1층" in property_type or "코너" in property_type:
    return 1
  if "2층" in property_type:
    return 2
  if "3층" in property_type:
    return 3
  return None


def parse_sales_hint(value: str) -> float:
  text = value.strip()
  if not text or text == "0원":
    return 0.0
  if "천만원 미만" in text:
    return 0.5
  amount = to_float(text)
  if "억" in text:
    return amount
  if "백만" in text:
    return amount / 100
  return amount


def sales_level(value: float) -> str:
  if value <= 0:
    return "없음"
  if value < 5:
    return "낮음"
  if value < 30:
    return "보통"
  return "높음"


def build_traffic_grid(records: list[TrafficRecord]) -> dict[tuple[int, int], list[TrafficRecord]]:
  grid: dict[tuple[int, int], list[TrafficRecord]] = {}
  for record in records:
    key = traffic_grid_key(record.lat, record.lng)
    grid.setdefault(key, []).append(record)
  return grid


def traffic_grid_key(lat: float, lng: float) -> tuple[int, int]:
  return (math_floor(lat * 1000), math_floor(lng * 1000))


def math_floor(value: float) -> int:
  return int(value // 1)


def aggregate_traffic_records(records: list[TrafficRecord]) -> list[TrafficRecord]:
  buckets: dict[tuple[str, str, float, float, str], dict[str, float | str]] = {}
  for record in records:
    key = (record.name, record.industry, round(record.lat, 6), round(record.lng, 6), record.district)
    bucket = buckets.setdefault(
      key,
      {
        "name": record.name,
        "industry": record.industry,
        "lat": record.lat,
        "lng": record.lng,
        "sido": record.sido,
        "sigungu": record.sigungu,
        "district": record.district,
        "visitors_sum": 0.0,
        "rows": 0.0,
        "male_weighted": 0.0,
        "female_weighted": 0.0,
        "teen_weighted": 0.0,
        "twenties_weighted": 0.0,
        "thirties_weighted": 0.0,
        "forties_weighted": 0.0,
        "fifties_weighted": 0.0,
        "latest_date": record.date,
        "basis_date": record.data_basis_date,
      },
    )
    weight = max(record.visitors, 1)
    bucket["visitors_sum"] = float(bucket["visitors_sum"]) + record.visitors
    bucket["rows"] = float(bucket["rows"]) + 1
    bucket["male_weighted"] = float(bucket["male_weighted"]) + record.male_ratio * weight
    bucket["female_weighted"] = float(bucket["female_weighted"]) + record.female_ratio * weight
    bucket["teen_weighted"] = float(bucket["teen_weighted"]) + record.teen_ratio * weight
    bucket["twenties_weighted"] = float(bucket["twenties_weighted"]) + record.twenties_ratio * weight
    bucket["thirties_weighted"] = float(bucket["thirties_weighted"]) + record.thirties_ratio * weight
    bucket["forties_weighted"] = float(bucket["forties_weighted"]) + record.forties_ratio * weight
    bucket["fifties_weighted"] = float(bucket["fifties_weighted"]) + record.fifties_plus_ratio * weight
    if record.date > str(bucket["latest_date"]):
      bucket["latest_date"] = record.date

  aggregated: list[TrafficRecord] = []
  for bucket in buckets.values():
    visitors_sum = float(bucket["visitors_sum"])
    rows = max(float(bucket["rows"]), 1)
    ratio_weight = max(visitors_sum, 1)
    aggregated.append(
      TrafficRecord(
        name=str(bucket["name"]),
        date=str(bucket["latest_date"]),
        industry=str(bucket["industry"]),
        lat=float(bucket["lat"]),
        lng=float(bucket["lng"]),
        sido=str(bucket["sido"]),
        sigungu=str(bucket["sigungu"]),
        district=str(bucket["district"]),
        visitors=round(visitors_sum / rows),
        male_ratio=round(float(bucket["male_weighted"]) / ratio_weight, 2),
        female_ratio=round(float(bucket["female_weighted"]) / ratio_weight, 2),
        teen_ratio=round(float(bucket["teen_weighted"]) / ratio_weight, 2),
        twenties_ratio=round(float(bucket["twenties_weighted"]) / ratio_weight, 2),
        thirties_ratio=round(float(bucket["thirties_weighted"]) / ratio_weight, 2),
        forties_ratio=round(float(bucket["forties_weighted"]) / ratio_weight, 2),
        fifties_plus_ratio=round(float(bucket["fifties_weighted"]) / ratio_weight, 2),
        data_basis_date=str(bucket["basis_date"]),
      )
    )
  return aggregated


@lru_cache(maxsize=1)
def get_data_loader() -> DataLoaderService:
  loader = DataLoaderService()
  return loader
