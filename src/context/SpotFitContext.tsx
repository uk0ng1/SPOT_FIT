import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { PropertyListing } from '../data/propertyListings';
import type { BepResult, RecommendationResult } from '../services/api';

export type StartupConditions = {
  businessType: string;
  targetAge: string;
  operationType: string;
  storeSize: number;
  priorityFactors: string[];
  budgetRent: number | '';
  budgetDeposit: number | '';
  needParking: boolean;
  minArea: number;
  maxArea: number;
  preferredFloor: number;
};

export type ScenarioResults = {
  conservative: BepResult | null;
  standard: BepResult | null;
  optimistic: BepResult | null;
};

type SpotFitState = {
  startupConditions: StartupConditions;
  setStartupConditions: (next: Partial<StartupConditions>) => void;
  selectedListing: PropertyListing | null;
  setSelectedListing: (listing: PropertyListing | null) => void;
  recommendations: RecommendationResult[];
  setRecommendations: (results: RecommendationResult[]) => void;
  selectedRecommendation: RecommendationResult | null;
  bepResult: BepResult | null;
  setBepResult: (result: BepResult | null) => void;
  scenarioResults: ScenarioResults;
  setScenarioResults: (results: ScenarioResults) => void;
  aiSummary: string;
  setAiSummary: (summary: string) => void;
  isRecommendLoading: boolean;
  setIsRecommendLoading: (loading: boolean) => void;
  isBepLoading: boolean;
  setIsBepLoading: (loading: boolean) => void;
  isSummaryLoading: boolean;
  setIsSummaryLoading: (loading: boolean) => void;
  recommendError: string;
  setRecommendError: (error: string) => void;
  bepError: string;
  setBepError: (error: string) => void;
  summaryError: string;
  setSummaryError: (error: string) => void;
};

const defaultConditions: StartupConditions = {
  businessType: '카페',
  targetAge: '20대',
  operationType: '직원 1명',
  storeSize: 20,
  priorityFactors: ['낮은 월세', '주차 가능'],
  budgetRent: 120,
  budgetDeposit: 2000,
  needParking: true,
  minArea: 10,
  maxArea: 30,
  preferredFloor: 1,
};

const storageKeys = {
  conditions: 'spotfit.startupConditions',
  listing: 'spotfit.selectedListing',
  recommendations: 'spotfit.recommendations',
  bep: 'spotfit.bepResult',
  scenarios: 'spotfit.scenarioResults',
  summary: 'spotfit.aiSummary',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown) {
  try {
    if (value === null || value === undefined || value === '') {
      window.localStorage.removeItem(key);
      return;
    }
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is best-effort only; UI state should still work in memory.
  }
}

function recommendationId(item: RecommendationResult) {
  return item.id || item.storeId || '';
}

const SpotFitContext = createContext<SpotFitState | null>(null);

export function SpotFitProvider({ children }: { children: ReactNode }) {
  const [startupConditionsState, setStartupConditionsState] = useState<StartupConditions>(() =>
    readStorage(storageKeys.conditions, defaultConditions)
  );
  const [selectedListingState, setSelectedListingState] = useState<PropertyListing | null>(() =>
    readStorage<PropertyListing | null>(storageKeys.listing, null)
  );
  const [recommendationsState, setRecommendationsState] = useState<RecommendationResult[]>(() =>
    readStorage(storageKeys.recommendations, [])
  );
  const [bepResultState, setBepResultState] = useState<BepResult | null>(() =>
    readStorage<BepResult | null>(storageKeys.bep, null)
  );
  const [scenarioResultsState, setScenarioResultsState] = useState<ScenarioResults>(() =>
    readStorage(storageKeys.scenarios, { conservative: null, standard: null, optimistic: null })
  );
  const [aiSummaryState, setAiSummaryState] = useState(() => readStorage(storageKeys.summary, ''));
  const [isRecommendLoading, setIsRecommendLoading] = useState(false);
  const [isBepLoading, setIsBepLoading] = useState(false);
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const [recommendError, setRecommendError] = useState('');
  const [bepError, setBepError] = useState('');
  const [summaryError, setSummaryError] = useState('');

  const selectedRecommendation = useMemo(() => {
    if (!selectedListingState) return null;
    return recommendationsState.find((item) => recommendationId(item) === selectedListingState.id) ?? null;
  }, [recommendationsState, selectedListingState]);

  const value = useMemo<SpotFitState>(() => ({
    startupConditions: startupConditionsState,
    setStartupConditions: (next) => {
      setStartupConditionsState((current) => {
        const merged = { ...current, ...next };
        writeStorage(storageKeys.conditions, merged);
        return merged;
      });
    },
    selectedListing: selectedListingState,
    setSelectedListing: (listing) => {
      setSelectedListingState(listing);
      writeStorage(storageKeys.listing, listing);
    },
    recommendations: recommendationsState,
    setRecommendations: (results) => {
      setRecommendationsState(results);
      writeStorage(storageKeys.recommendations, results);
    },
    selectedRecommendation,
    bepResult: bepResultState,
    setBepResult: (result) => {
      setBepResultState(result);
      writeStorage(storageKeys.bep, result);
    },
    scenarioResults: scenarioResultsState,
    setScenarioResults: (results) => {
      setScenarioResultsState(results);
      writeStorage(storageKeys.scenarios, results);
    },
    aiSummary: aiSummaryState,
    setAiSummary: (summary) => {
      setAiSummaryState(summary);
      writeStorage(storageKeys.summary, summary);
    },
    isRecommendLoading,
    setIsRecommendLoading,
    isBepLoading,
    setIsBepLoading,
    isSummaryLoading,
    setIsSummaryLoading,
    recommendError,
    setRecommendError,
    bepError,
    setBepError,
    summaryError,
    setSummaryError,
  }), [
    aiSummaryState,
    bepError,
    bepResultState,
    isBepLoading,
    isRecommendLoading,
    isSummaryLoading,
    recommendError,
    recommendationsState,
    scenarioResultsState,
    selectedListingState,
    selectedRecommendation,
    startupConditionsState,
    summaryError,
  ]);

  return <SpotFitContext.Provider value={value}>{children}</SpotFitContext.Provider>;
}

export function useSpotFit() {
  const context = useContext(SpotFitContext);
  if (!context) {
    throw new Error('useSpotFit must be used within SpotFitProvider');
  }
  return context;
}
