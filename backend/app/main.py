import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from app.routers import ai_summary, recommend, simulation
from app.schemas.models import LocationRecommendationResult
from app.services.data_loader_service import get_data_loader
from app.services.recommendation_service import RecommendationService

load_dotenv()


def get_allowed_origins() -> list[str]:
  defaults = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ]
  configured = os.getenv("FRONTEND_ORIGINS")
  if not configured:
    return defaults
  return [origin.strip() for origin in configured.split(",") if origin.strip()]


app = FastAPI(title="SPOT FIT API", version="0.1.0")

app.add_middleware(
  CORSMiddleware,
  allow_origins=get_allowed_origins(),
  allow_credentials=True,
  allow_methods=["*"],
  allow_headers=["*"],
)

app.include_router(recommend.router)
app.include_router(simulation.router)
app.include_router(ai_summary.router)


@app.on_event("startup")
def load_market_data() -> None:
  get_data_loader().load_all()


@app.get("/")
def root() -> dict[str, str]:
  return {"message": "SPOT FIT API is running"}


@app.get("/health")
def health() -> dict[str, str]:
  return {"status": "ok"}


@app.get("/recommend", response_model=list[LocationRecommendationResult])
def recommend_startup_locations(
  industry: str,
  budget: float,
  target: str,
  area: float,
  floor: int | None = None,
  minArea: float | None = None,
  maxArea: float | None = None,
) -> list[LocationRecommendationResult]:
  return RecommendationService().recommend(
    industry=industry,
    budget=budget,
    target=target,
    area=area,
    floor=floor,
    min_area=minArea,
    max_area=maxArea,
  )
