"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { MatchCard } from "@/components/MatchCard";
import { PredictionSummary } from "@/components/PredictionSummary";
import {
  loadPredictions,
  resetPredictions,
  savePredictions,
  upsertPrediction
} from "@/lib/storage";
import type { Match, Prediction, TeamSide } from "@/types/match";

type MatchesResponse = {
  matches: Match[];
  source: "live" | "mock";
  error?: string;
};

function todayKey() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function Home() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [currentMatchId, setCurrentMatchId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<"live" | "mock">("mock");
  const date = useMemo(todayKey, []);

  const predictedMatchIds = useMemo(
    () => new Set(predictions.map((prediction) => prediction.matchId)),
    [predictions]
  );

  const currentMatch = useMemo(() => {
    if (currentMatchId) {
      return matches.find((match) => match.id === currentMatchId) ?? null;
    }

    return matches.find((match) => !predictedMatchIds.has(match.id)) ?? null;
  }, [currentMatchId, matches, predictedMatchIds]);

  const currentIndex = currentMatch
    ? matches.findIndex((match) => match.id === currentMatch.id) + 1
    : matches.length;

  const hasPredictedAllMatches = matches.length > 0 && predictions.length >= matches.length;

  const fetchMatches = useCallback(
    async (refreshing = false) => {
      if (refreshing) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setError(null);

      try {
        const response = await fetch(`/api/matches?date=${date}`, {
          cache: "no-store"
        });
        const payload = (await response.json()) as MatchesResponse;

        if (!response.ok) {
          throw new Error(payload.error ?? "Unable to load matches.");
        }

        setMatches(payload.matches);
        setSource(payload.source);

        if (payload.error) {
          setError(`${payload.error} Using mock matches for local development.`);
        }
      } catch (fetchError) {
        setError(fetchError instanceof Error ? fetchError.message : "Unable to load matches.");
        setMatches([]);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [date]
  );

  useEffect(() => {
    setPredictions(loadPredictions(date));
    void fetchMatches();
  }, [date, fetchMatches]);

  useEffect(() => {
    if (matches.length === 0) {
      return;
    }

    const validMatchIds = new Set(matches.map((match) => match.id));
    const validPredictions = predictions.filter((prediction) =>
      validMatchIds.has(prediction.matchId)
    );

    if (validPredictions.length !== predictions.length) {
      setPredictions(validPredictions);
      savePredictions(date, validPredictions);
    }
  }, [date, matches, predictions]);

  function handlePredict(side: TeamSide) {
    if (!currentMatch) {
      return;
    }

    const predictedTeam =
      side === "left" ? currentMatch.leftTeam : currentMatch.rightTeam;
    const nextPredictions = upsertPrediction(date, {
      matchId: currentMatch.id,
      predictedTeamSide: side,
      predictedTeamName: predictedTeam.name || "TBD",
      createdAt: new Date().toISOString()
    });

    setPredictions(nextPredictions);
    setCurrentMatchId(null);
  }

  function handleReset() {
    resetPredictions(date);
    setPredictions([]);
    setCurrentMatchId(null);
  }

  function handleEdit(matchId: string) {
    setPredictions((existingPredictions) => {
      const nextPredictions = existingPredictions.filter(
        (prediction) => prediction.matchId !== matchId
      );
      savePredictions(date, nextPredictions);
      return nextPredictions;
    });
    setCurrentMatchId(matchId);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-5 py-6 sm:py-10">
      <header className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-teal-700">
            {source === "mock" ? "Mock fixtures" : "Live fixtures"}
          </p>
          <h1 className="mt-1 text-4xl font-black tracking-normal text-slate-950">
            World Cup Picks
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void fetchMatches(true)}
          disabled={isRefreshing}
          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-black text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isRefreshing ? "Refreshing" : "Refresh games"}
        </button>
      </header>

      {error ? (
        <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
          {error}
        </div>
      ) : null}

      <div className="flex flex-1 items-center">
        {isLoading ? (
          <section className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-sm font-black uppercase tracking-wide text-slate-400">
              Loading
            </p>
            <h2 className="mt-2 text-2xl font-black text-slate-950">
              Finding today&apos;s games
            </h2>
          </section>
        ) : matches.length === 0 ? (
          <section className="w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-sm font-black uppercase tracking-wide text-slate-400">
              Empty slate
            </p>
            <h2 className="mt-2 text-3xl font-black text-slate-950">
              No World Cup games today.
            </h2>
            <button
              type="button"
              onClick={() => void fetchMatches(true)}
              className="mt-6 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-black text-white"
            >
              Refresh games
            </button>
          </section>
        ) : hasPredictedAllMatches ? (
          <PredictionSummary
            matches={matches}
            predictions={predictions}
            onEdit={handleEdit}
            onReset={handleReset}
          />
        ) : currentMatch ? (
          <MatchCard
            match={currentMatch}
            progressLabel={`${Math.min(currentIndex, matches.length)} of ${matches.length} games`}
            onPredict={handlePredict}
          />
        ) : null}
      </div>

      {matches.length > 0 && !isLoading ? (
        <button
          type="button"
          onClick={handleReset}
          className="mt-6 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
        >
          Reset today&apos;s picks
        </button>
      ) : null}
    </main>
  );
}
