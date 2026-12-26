export type Role = 'PLAYER' | 'ORGANIZER' | 'ADMIN';
export type TournamentStatus = 'DRAFT' | 'OPEN' | 'ONGOING' | 'COMPLETED';
export type TournamentFormat = 'SINGLE_ELIMINATION' | 'ROUND_ROBIN';
export type RegistrationStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type MatchStatus = 'PENDING' | 'SCHEDULED' | 'COMPLETED';

export interface Paginated<T> {
  items: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface LoginResult {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: SessionUser;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  studentId: string | null;
  inGameName: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface Game {
  id: number;
  name: string;
  genre: string | null;
  teamSize: number;
}

export interface Tournament {
  id: number;
  gameId: number;
  game: Game;
  organizerId: number;
  title: string;
  description: string | null;
  format: TournamentFormat;
  maxTeams: number;
  registrationDeadline: string;
  startDate: string | null;
  prizePool: number | null;
  status: TournamentStatus;
  createdAt: string;
}

export interface TeamSummary {
  id: number;
  name: string;
  tag: string;
  captainId?: number;
  createdAt?: string;
  memberCount?: number;
}

export interface TeamMember {
  userId: number;
  name: string;
  inGameName: string | null;
  inGameRole: string | null;
  joinedAt: string;
}

export interface TeamDetail {
  id: number;
  name: string;
  tag: string;
  createdAt: string;
  captain: { id: number; name: string; inGameName: string | null };
  members: TeamMember[];
}

export interface Registration {
  id: number;
  tournamentId: number;
  teamId: number;
  team: TeamSummary;
  status: RegistrationStatus;
  seed: number | null;
  registeredAt: string;
}

export interface TeamRegistration {
  id: number;
  status: RegistrationStatus;
  seed: number | null;
  registeredAt: string;
  tournament: {
    id: number;
    title: string;
    status: TournamentStatus;
    registrationDeadline: string;
  };
}

export interface Match {
  id: number;
  tournamentId: number;
  round: number;
  matchNo: number;
  teamAId: number | null;
  teamA: TeamSummary | null;
  teamBId: number | null;
  teamB: TeamSummary | null;
  scoreA: number | null;
  scoreB: number | null;
  winnerId: number | null;
  winner: TeamSummary | null;
  status: MatchStatus;
  scheduledAt: string | null;
  nextMatchId: number | null;
  nextSlot: 'A' | 'B' | null;
}

export interface StandingRow {
  rank: number;
  team: TeamSummary;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  points: number;
}

export interface Standings {
  tournament: { id: number; title: string; format: TournamentFormat; status: TournamentStatus };
  table: StandingRow[];
}

export interface AuditLog {
  id: number;
  userId: number | null;
  user: { id: number; name: string; role: Role } | null;
  action: string;
  entity: string;
  entityId: string | null;
  oldValue: Record<string, unknown> | null;
  newValue: Record<string, unknown> | null;
  ipAddress: string | null;
  createdAt: string;
}

export interface ActionResult {
  ok: boolean;
  message: string;
  fieldErrors?: Record<string, string>;
  redirectTo?: string;
}
