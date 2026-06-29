const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

async function postJson<TResponse>(path: string, payload: unknown): Promise<TResponse> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let message = `API 요청에 실패했습니다. (${response.status})`;
    try {
      const errorBody = await response.json();
      message = errorBody.detail || message;
    } catch {
      // Keep generic message.
    }
    throw new Error(message);
  }

  return response.json() as Promise<TResponse>;
}

export type ListingPayload = {
  id: string;
  dong?: string;
  propertyType?: string;
  commercialGrade?: string;
  areaPyeong?: number;
  deposit?: number;
  rent?: number;
  maintenanceFee?: number;
  premium?: number;
  parking?: boolean;
  lat?: number;
  lng?: number;
};

export type RecommendPayload = {
  businessType: string;
  budgetRent?: number;
  budgetDeposit?: number;
  needParking?: boolean;
  minArea?: number;
  maxArea?: number;
  listings: ListingPayload[];
};

export type RecommendationResult = {
  id: string;
  storeId?: string;
  storeName?: string;
  score: number;
  rank?: number;
  grade: string;
  scores?: {
    conditionScore: number;
    trafficScore: number;
    targetScore: number;
    competitionScore: number;
    rentScore: number;
  };
  reasons: string[];
  marketAnalysis?: {
    radius: number;
    totalVisitors: number;
    targetGenderRatio: number;
    targetAgeRatio: number;
    competitorCount: number;
    district: string;
    salesInfo?: {
      industry: string;
      salesAmount: string;
      basisDate: string;
      salesLevel: string;
    } | null;
  };
};

export type BepPayload = {
  rent: number;
  maintenanceFee?: number;
  deposit?: number;
  premium?: number;
  interiorCost?: number;
  laborCost?: number;
  materialCostRate?: number;
  avgPrice: number;
  expectedCustomersPerDay: number;
  openDays?: number;
  otherFixedCost?: number;
};

export type BepResult = {
  monthlySales: number;
  fixedCost: number;
  variableCost: number;
  expectedProfit: number;
  bepSales: number;
  bepCustomersPerDay: number;
  initialCost: number;
  profitMargin: number;
};

export type AiSummaryPayload = {
  businessType: string;
  startupConditions?: Record<string, unknown>;
  listing: Record<string, unknown>;
  recommendation?: Record<string, unknown>;
  bepResult?: Record<string, unknown>;
  scenarioResults?: Record<string, unknown>;
};

export type AiSummaryResult = {
  summary: string;
};

export function recommendLocations(payload: RecommendPayload) {
  return postJson<RecommendationResult[]>('/api/recommend', payload);
}

export async function recommendStartupLocations(params: {
  industry: string;
  budget: number;
  target: string;
  area: number;
  minArea?: number;
  maxArea?: number;
  floor?: number;
}) {
  const searchParams = new URLSearchParams({
    industry: params.industry,
    budget: String(params.budget),
    target: params.target,
    area: String(params.area),
  });
  if (params.floor !== undefined) {
    searchParams.set('floor', String(params.floor));
  }
  if (params.minArea !== undefined) {
    searchParams.set('minArea', String(params.minArea));
  }
  if (params.maxArea !== undefined) {
    searchParams.set('maxArea', String(params.maxArea));
  }
  const response = await fetch(`${API_BASE_URL}/recommend?${searchParams.toString()}`);
  if (!response.ok) {
    let message = `추천 API 요청에 실패했습니다. (${response.status})`;
    try {
      const errorBody = await response.json();
      message = errorBody.detail || message;
    } catch {
      // Keep generic message.
    }
    throw new Error(message);
  }
  const results = (await response.json()) as RecommendationResult[];
  return results.map((result) => ({
    ...result,
    id: result.id ?? result.storeId ?? '',
    grade: result.grade ?? scoreGrade(result.score),
  }));
}

function scoreGrade(score: number) {
  if (score >= 85) return '매우 적합';
  if (score >= 70) return '적합';
  if (score >= 55) return '보통';
  return '검토 필요';
}

export function calculateBep(payload: BepPayload) {
  return postJson<BepResult>('/api/simulation/bep', payload);
}

export function generateLocationSummary(payload: AiSummaryPayload) {
  return postJson<AiSummaryResult>('/api/ai/location-summary', payload);
}
