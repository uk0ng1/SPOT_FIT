"""배포용 데이터 번들 생성 스크립트.

Cloud Run 컨테이너에는 ~/Downloads의 대용량 원본 CSV가 없으므로, 이 스크립트로
배포에 함께 실을 데이터를 backend/data/ 에 모은다.

- traffic_aggregated.pkl : 122MB 유동인구 CSV를 집계한 결과 리스트만 pickle (≈2MB)
- sales.csv              : 상권 매출현황 CSV (cp949, 소용량)
- vacant_stores.csv      : 공실 매물 CSV (utf-8-sig)

로컬에서 한 번 실행해 결과물을 커밋/번들한다.
실행: cd backend && venv\\Scripts\\python.exe scripts\\build_deploy_data.py
"""
from __future__ import annotations

import pickle
import shutil
import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND))

from app.services.data_loader_service import (  # noqa: E402
    DataLoaderService,
    aggregate_traffic_records,
)

DATA = BACKEND / "data"
DATA.mkdir(exist_ok=True)
DOWNLOADS = Path.home() / "Downloads"


def build_traffic() -> None:
    records = None
    cache_files = sorted((BACKEND / ".cache").glob("traffic_aggregated_*.pkl"))
    if cache_files:
        with cache_files[0].open("rb") as file:
            payload = pickle.load(file)
        records = payload.get("records")
        print(f"[traffic] 기존 캐시에서 로드: {len(records)}건 ({cache_files[0].name})")

    if not records:
        loader = DataLoaderService()
        path = loader._resolve_path(
            "TRAFFIC_CSV_PATH",
            [
                DOWNLOADS / "강원특별자치도 춘천시_관광지 및 상권 정밀 위치기반 이용자 실태 현황_20211221 (1).csv",
                DOWNLOADS / "강원특별자치도 춘천시_관광지 및 상권 정밀 위치기반 이용자 실태 현황_20211221.csv",
            ],
        )
        print(f"[traffic] 원본 CSV 파싱: {path.name}")
        records = aggregate_traffic_records(loader._load_traffic_records(path))
        print(f"[traffic] 집계 완료: {len(records)}건")

    out = DATA / "traffic_aggregated.pkl"
    with out.open("wb") as file:
        pickle.dump(records, file)
    print(f"[traffic] 저장: {out} ({out.stat().st_size / 1024:.0f} KB)")


def copy_csv(candidates: list[Path], dest_name: str) -> None:
    for src in candidates:
        if src.exists():
            dest = DATA / dest_name
            shutil.copyfile(src, dest)
            print(f"[csv] {dest_name} <- {src.name} ({dest.stat().st_size / 1024:.0f} KB)")
            return
    raise FileNotFoundError(f"{dest_name} 원본을 찾지 못했습니다: {candidates}")


def main() -> None:
    build_traffic()
    copy_csv(
        [
            DOWNLOADS / "강원특별자치도 춘천시_상권 매출현황_20230701 (1).csv",
            DOWNLOADS / "강원특별자치도 춘천시_상권 매출현황_20230701.csv",
        ],
        "sales.csv",
    )
    copy_csv(
        [BACKEND.parent / "춘천_상가부동산_매물_가상데이터_202606.csv"],
        "vacant_stores.csv",
    )
    print("완료. backend/data/ 에 배포 데이터가 준비되었습니다.")


if __name__ == "__main__":
    main()
