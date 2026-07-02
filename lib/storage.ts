import type { Prediction } from "@/types/match";

const STORAGE_PREFIX = "world-cup-picks";

export function predictionStorageKey(date: string) {
  return `${STORAGE_PREFIX}:${date}`;
}

export function loadPredictions(date: string): Prediction[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(predictionStorageKey(date));
    return raw ? (JSON.parse(raw) as Prediction[]) : [];
  } catch {
    return [];
  }
}

export function savePredictions(date: string, predictions: Prediction[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(predictionStorageKey(date), JSON.stringify(predictions));
}

export function upsertPrediction(date: string, prediction: Prediction) {
  const predictions = loadPredictions(date);
  const nextPredictions = [
    ...predictions.filter((item) => item.matchId !== prediction.matchId),
    prediction
  ];

  savePredictions(date, nextPredictions);
  return nextPredictions;
}

export function resetPredictions(date: string) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(predictionStorageKey(date));
}
