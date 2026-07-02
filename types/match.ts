export type TeamSide = "left" | "right";

export type MatchStatus =
  | "scheduled"
  | "live"
  | "finished"
  | "postponed"
  | "unknown";

export type Team = {
  id?: string;
  name: string;
  logoUrl?: string;
  flagUrl?: string;
};

export type Match = {
  id: string;
  kickoffTimeUtc: string;
  kickoffTimeLocal: string;
  leftTeam: Team;
  rightTeam: Team;
  venue?: string;
  city?: string;
  status?: MatchStatus;
};

export type Prediction = {
  matchId: string;
  predictedTeamSide: TeamSide;
  predictedTeamName: string;
  createdAt: string;
};
