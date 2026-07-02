"use client";

import type { Match, Prediction } from "@/types/match";

type PredictionSummaryProps = {
  matches: Match[];
  predictions: Prediction[];
  onEdit: (matchId: string) => void;
  onReset: () => void;
};

export function PredictionSummary({
  matches,
  predictions,
  onEdit,
  onReset
}: PredictionSummaryProps) {
  const predictionsByMatch = new Map(
    predictions.map((prediction) => [prediction.matchId, prediction])
  );

  return (
    <section className="w-full">
      <div className="mb-6 text-center">
        <p className="text-sm font-bold uppercase tracking-wide text-slate-400">
          Picks complete
        </p>
        <h2 className="mt-2 text-3xl font-black text-slate-950">Today&apos;s predictions</h2>
      </div>

      <div className="space-y-3">
        {matches.map((match) => {
          const prediction = predictionsByMatch.get(match.id);

          return (
            <article
              key={match.id}
              className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-500">
                    {match.kickoffTimeLocal}
                  </p>
                  <h3 className="mt-1 text-lg font-black leading-tight text-slate-950">
                    {match.leftTeam.name || "TBD"} vs {match.rightTeam.name || "TBD"}
                  </h3>
                  <p className="mt-2 text-sm font-semibold text-emerald-700">
                    Pick: {prediction?.predictedTeamName ?? "Not picked"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onEdit(match.id)}
                  className="shrink-0 rounded-full border border-slate-200 px-4 py-2 text-sm font-black text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
                >
                  Edit
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onReset}
        className="mt-6 w-full rounded-2xl bg-slate-950 px-4 py-4 text-sm font-black text-white transition hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-300"
      >
        Reset today&apos;s picks
      </button>
    </section>
  );
}
