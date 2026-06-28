from pydantic import BaseModel, Field


class ListingInput(BaseModel):
  id: str
  dong: str | None = None
  propertyType: str | None = None
  commercialGrade: str | None = None
  areaPyeong: float | None = None
  deposit: float | None = None
  rent: float | None = None
  maintenanceFee: float | None = None
  premium: float | None = None
  parking: bool | None = None
  lat: float | None = None
  lng: float | None = None


class RecommendRequest(BaseModel):
  businessType: str
  budgetRent: float | None = None
  budgetDeposit: float | None = None
  needParking: bool | None = None
  minArea: float | None = None
  maxArea: float | None = None
  listings: list[ListingInput]


class RecommendResult(BaseModel):
  id: str
  score: int
  grade: str
  reasons: list[str]


class RecommendationScores(BaseModel):
  conditionScore: int
  trafficScore: int
  targetScore: int
  competitionScore: int
  rentScore: int


class SalesInfo(BaseModel):
  industry: str
  salesAmount: str
  basisDate: str
  salesLevel: str


class MarketAnalysisResult(BaseModel):
  radius: int
  totalVisitors: int
  targetGenderRatio: float
  targetAgeRatio: float
  competitorCount: int
  district: str
  salesInfo: SalesInfo | None = None


class LocationRecommendationResult(BaseModel):
  storeId: str
  storeName: str
  score: int
  rank: int
  scores: RecommendationScores
  reasons: list[str]
  marketAnalysis: MarketAnalysisResult


class BepRequest(BaseModel):
  # rent/maintenance/deposit/premium/interior/labor/other costs are in KRW 10,000 units.
  rent: float
  maintenanceFee: float = 0
  deposit: float = 0
  premium: float = 0
  interiorCost: float = 0
  laborCost: float = 0
  materialCostRate: float = Field(default=0.35, ge=0, lt=1)
  # avgPrice is in KRW. Customers and open days must be positive for BEP math.
  avgPrice: float = Field(gt=0)
  expectedCustomersPerDay: float = Field(gt=0)
  openDays: int = Field(default=26, ge=1, le=31)
  otherFixedCost: float = 0


class BepResult(BaseModel):
  monthlySales: int
  fixedCost: int
  variableCost: int
  expectedProfit: int
  bepSales: int
  bepCustomersPerDay: int
  initialCost: int
  profitMargin: float


class AiSummaryRequest(BaseModel):
  businessType: str
  startupConditions: dict | None = None
  listing: dict
  recommendation: dict | None = None
  bepResult: dict | None = None
  scenarioResults: dict | None = None


class AiSummaryResult(BaseModel):
  summary: str
