import type { RecommendationResult } from '../services/api';

const STORAGE_KEY = 'spotfit.recommendations';

export function saveRecommendations(results: RecommendationResult[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
}

export function loadRecommendations(): RecommendationResult[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as RecommendationResult[]) : [];
  } catch {
    return [];
  }
}
