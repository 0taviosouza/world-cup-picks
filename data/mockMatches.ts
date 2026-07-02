import type { Match } from "@/types/match";

const today = new Date();

function todayAtUtc(hours: number, minutes = 0) {
  const date = new Date(
    Date.UTC(
      today.getUTCFullYear(),
      today.getUTCMonth(),
      today.getUTCDate(),
      hours,
      minutes
    )
  );

  return date.toISOString();
}

export const mockMatches: Match[] = [
  {
    id: "mock-spain-austria",
    kickoffTimeUtc: todayAtUtc(16),
    kickoffTimeLocal: "",
    leftTeam: {
      id: "esp",
      name: "Spain",
      flagUrl: "https://media.api-sports.io/flags/es.svg"
    },
    rightTeam: {
      id: "aut",
      name: "Austria",
      flagUrl: "https://media.api-sports.io/flags/at.svg"
    },
    venue: "Stadium TBD",
    city: "City TBD",
    status: "scheduled"
  },
  {
    id: "mock-portugal-croatia",
    kickoffTimeUtc: todayAtUtc(19, 30),
    kickoffTimeLocal: "",
    leftTeam: {
      id: "por",
      name: "Portugal",
      flagUrl: "https://media.api-sports.io/flags/pt.svg"
    },
    rightTeam: {
      id: "hrv",
      name: "Croatia",
      flagUrl: "https://media.api-sports.io/flags/hr.svg"
    },
    venue: "Stadium TBD",
    city: "City TBD",
    status: "scheduled"
  },
  {
    id: "mock-switzerland-algeria",
    kickoffTimeUtc: todayAtUtc(22),
    kickoffTimeLocal: "",
    leftTeam: {
      id: "che",
      name: "Switzerland",
      flagUrl: "https://media.api-sports.io/flags/ch.svg"
    },
    rightTeam: {
      id: "dza",
      name: "Algeria",
      flagUrl: "https://media.api-sports.io/flags/dz.svg"
    },
    venue: "Stadium TBD",
    city: "City TBD",
    status: "scheduled"
  }
];
