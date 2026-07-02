import { mockMatches } from "@/data/mockMatches";
import type { Match, MatchStatus } from "@/types/match";

type ApiFootballFixture = {
  fixture?: {
    id?: number;
    date?: string;
    status?: {
      short?: string;
      long?: string;
    };
    venue?: {
      name?: string;
      city?: string;
    };
  };
  teams?: {
    home?: {
      id?: number;
      name?: string;
      logo?: string;
    };
    away?: {
      id?: number;
      name?: string;
      logo?: string;
    };
  };
};

const WORLD_CUP_LEAGUE_ID = process.env.FOOTBALL_API_WORLD_CUP_LEAGUE_ID ?? "1";
const API_HOST = process.env.FOOTBALL_API_HOST ?? "v3.football.api-sports.io";
const API_BASE_URL = process.env.FOOTBALL_API_BASE_URL ?? `https://${API_HOST}`;

export function formatLocalKickoff(isoDate: string) {
  const date = new Date(isoDate);

  if (Number.isNaN(date.getTime())) {
    return "Time TBD";
  }

  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short"
  }).format(date);
}

export function withLocalKickoff(match: Match): Match {
  return {
    ...match,
    kickoffTimeLocal: formatLocalKickoff(match.kickoffTimeUtc)
  };
}

export function normalizeStatus(shortStatus?: string): MatchStatus {
  if (!shortStatus) {
    return "unknown";
  }

  if (["NS", "TBD"].includes(shortStatus)) {
    return "scheduled";
  }

  if (["1H", "HT", "2H", "ET", "BT", "P", "SUSP", "INT", "LIVE"].includes(shortStatus)) {
    return "live";
  }

  if (["FT", "AET", "PEN"].includes(shortStatus)) {
    return "finished";
  }

  if (["PST", "CANC", "ABD", "AWD", "WO"].includes(shortStatus)) {
    return "postponed";
  }

  return "unknown";
}

export function normalizeFixture(fixture: ApiFootballFixture): Match {
  const kickoffTimeUtc = fixture.fixture?.date ?? new Date().toISOString();
  const leftTeamName = fixture.teams?.home?.name?.trim() || "TBD";
  const rightTeamName = fixture.teams?.away?.name?.trim() || "TBD";

  return withLocalKickoff({
    id: String(fixture.fixture?.id ?? `${leftTeamName}-${rightTeamName}-${kickoffTimeUtc}`),
    kickoffTimeUtc,
    kickoffTimeLocal: "",
    leftTeam: {
      id: fixture.teams?.home?.id ? String(fixture.teams.home.id) : undefined,
      name: leftTeamName,
      logoUrl: fixture.teams?.home?.logo
    },
    rightTeam: {
      id: fixture.teams?.away?.id ? String(fixture.teams.away.id) : undefined,
      name: rightTeamName,
      logoUrl: fixture.teams?.away?.logo
    },
    venue: fixture.fixture?.venue?.name,
    city: fixture.fixture?.venue?.city,
    status: normalizeStatus(fixture.fixture?.status?.short)
  });
}

export function hasFootballApiCredentials() {
  return Boolean(process.env.FOOTBALL_API_KEY);
}

export function getMockMatches() {
  return mockMatches.map(withLocalKickoff);
}

export async function getTodaysWorldCupMatches(date: string): Promise<Match[]> {
  const apiKey = process.env.FOOTBALL_API_KEY;

  if (!apiKey || process.env.NEXT_PUBLIC_USE_MOCK_FIXTURES === "true") {
    return getMockMatches();
  }

  const url = new URL("/fixtures", API_BASE_URL);
  url.searchParams.set("date", date);
  url.searchParams.set("league", WORLD_CUP_LEAGUE_ID);
  url.searchParams.set("season", process.env.FOOTBALL_API_WORLD_CUP_SEASON ?? "2026");

  const response = await fetch(url, {
    headers: {
      "x-rapidapi-host": API_HOST,
      "x-rapidapi-key": apiKey
    },
    next: {
      revalidate: 300
    }
  });

  if (!response.ok) {
    throw new Error(`Fixtures API request failed with ${response.status}`);
  }

  const payload = (await response.json()) as { response?: ApiFootballFixture[] };
  return (payload.response ?? []).map(normalizeFixture);
}
