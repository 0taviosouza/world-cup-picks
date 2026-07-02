"use client";

import { AnimatePresence, motion, useMotionValue, useTransform } from "framer-motion";
import Image from "next/image";
import type { Match, Team, TeamSide } from "@/types/match";

type MatchCardProps = {
  match: Match;
  progressLabel: string;
  onPredict: (side: TeamSide) => void;
};

function getInitials(name: string) {
  const fallbackName = name.trim() || "TBD";
  return fallbackName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function TeamBadge({ team, align }: { team: Team; align: "left" | "right" }) {
  const imageUrl = team.flagUrl ?? team.logoUrl;
  const name = team.name || "TBD";

  return (
    <div className={`flex min-w-0 flex-1 flex-col items-${align === "left" ? "start" : "end"} gap-3`}>
      <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-50 text-lg font-black text-slate-700">
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt=""
            width={64}
            height={64}
            className="h-full w-full object-cover"
            unoptimized
          />
        ) : (
          getInitials(name)
        )}
      </div>
      <h2 className={`max-w-full text-${align} text-2xl font-black leading-tight text-slate-950`}>
        {name}
      </h2>
    </div>
  );
}

function StatusPill({ status }: { status?: Match["status"] }) {
  const label = status ?? "unknown";
  const color =
    label === "live"
      ? "bg-rose-50 text-rose-700"
      : label === "finished"
        ? "bg-slate-100 text-slate-600"
        : "bg-emerald-50 text-emerald-700";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${color}`}>
      {label}
    </span>
  );
}

export function MatchCard({ match, progressLabel, onPredict }: MatchCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-180, 0, 180], [-9, 0, 9]);
  const leftOpacity = useTransform(x, [-140, -60], [1, 0]);
  const rightOpacity = useTransform(x, [60, 140], [0, 1]);
  const place = [match.venue, match.city].filter(Boolean).join(", ") || "Venue TBD";

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex w-full items-center justify-between px-1 text-sm font-semibold text-slate-500">
        <span>{progressLabel}</span>
        <StatusPill status={match.status} />
      </div>

      <AnimatePresence mode="wait">
        <motion.article
          key={match.id}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          style={{ x, rotate }}
          initial={{ opacity: 0, scale: 0.96, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 24 }}
          transition={{ type: "spring", stiffness: 240, damping: 24 }}
          onDragEnd={(_, info) => {
            if (info.offset.x < -110 || info.velocity.x < -700) {
              onPredict("left");
            }

            if (info.offset.x > 110 || info.velocity.x > 700) {
              onPredict("right");
            }
          }}
          className="relative min-h-[470px] w-full touch-pan-y overflow-hidden rounded-[28px] border border-slate-200 bg-white p-6 shadow-card"
        >
          <motion.div
            style={{ opacity: leftOpacity }}
            className="absolute left-5 top-5 rounded-full bg-slate-950 px-4 py-2 text-xs font-black uppercase tracking-wide text-white"
          >
            Left wins
          </motion.div>
          <motion.div
            style={{ opacity: rightOpacity }}
            className="absolute right-5 top-5 rounded-full bg-slate-950 px-4 py-2 text-xs font-black uppercase tracking-wide text-white"
          >
            Right wins
          </motion.div>

          <div className="flex h-full flex-col justify-between gap-8">
            <div className="pt-10 text-center">
              <p className="text-sm font-bold uppercase tracking-wide text-slate-400">
                Kickoff
              </p>
              <p className="mt-1 text-3xl font-black text-slate-950">
                {match.kickoffTimeLocal}
              </p>
              <p className="mt-2 text-sm font-medium text-slate-500">{place}</p>
            </div>

            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              <TeamBadge team={match.leftTeam} align="left" />
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-950 text-sm font-black text-white">
                VS
              </div>
              <TeamBadge team={match.rightTeam} align="right" />
            </div>

            <p className="text-center text-sm font-semibold text-slate-400">
              Swipe left for left team, right for right team.
            </p>
          </div>
        </motion.article>
      </AnimatePresence>

      <div className="grid w-full grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onPredict("left")}
          className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black text-slate-900 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200"
        >
          Left team wins
        </button>
        <button
          type="button"
          onClick={() => onPredict("right")}
          className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-black text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-300"
        >
          Right team wins
        </button>
      </div>
    </div>
  );
}
