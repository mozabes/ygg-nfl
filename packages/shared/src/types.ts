/** Shapes the server returns and the web app reads. */

export type GameState = 'pre' | 'in' | 'post';

/** Who a broadcast is for: the whole country, or the home or away team's market. */
export type BroadcastScope = 'national' | 'home' | 'away';

export interface Broadcast {
  scope: BroadcastScope;
  /** The name as the source gives it, e.g. "DAZN IND", "Peacock", "Spectrum Sports Net". */
  name: string;
  kind: 'tv' | 'streaming';
}

export interface Game {
  id: string;
  season: number;
  /** 1 preseason, 2 regular season, 3 playoffs, 5 play-in (ESPN's numbering). */
  seasonType: number;
  /** ISO time of tip-off, UTC. */
  start: string;
  /** The NBA day it belongs to (Eastern date), YYYY-MM-DD. */
  day: string;
  home: string;
  away: string;
  homeScore: number | null;
  awayScore: number | null;
  state: GameState;
  /** "Final", "Q3 5:42", "Postponed", "7:00 PM ET". */
  detail: string;
  /** Points per period, home and away. Overtimes are periods 5+. */
  homeLines: number[];
  awayLines: number[];
  homeRecord: string | null;
  awayRecord: string | null;
  venue: string | null;
  broadcasts: Broadcast[];
  /** YouTube video id of NBA's full game highlights, once posted. */
  highlight: string | null;
}

export interface Highlight {
  videoId: string;
  kind: 'full' | 'extended';
  title: string;
}

/** One player's line in one game. `stats` follows the box's `labels` (MIN, PTS, FG, …). */
export interface PlayerLine {
  id: string;
  name: string;
  short: string;
  jersey: string;
  pos: string;
  starter: boolean;
  /** Didn't play; `reason` says why ("COACH'S DECISION", "INJURY"). */
  dnp: boolean;
  reason: string | null;
  stats: string[];
}

/** One team's box for one game. Team values are as displayed ("39-89", "44"). */
export interface TeamBox {
  team: string;
  stats: Record<string, string>;
  /** Column labels for player lines, as the source orders them. */
  labels: string[];
  players: PlayerLine[];
  /** The team totals row under the player lines, same order as `labels`. */
  totals: string[];
}

export interface GameDetail extends Game {
  box: TeamBox[];
  highlights: Highlight[];
}

export interface Standing {
  team: string;
  conf: 'East' | 'West';
  seed: number;
  wins: number;
  losses: number;
  gb: string;
  streak: string;
  lastTen: string;
  home: string;
  road: string;
}

export interface StandingsResponse {
  /** The day the snapshot was taken (Eastern), or null before the first one. */
  day: string | null;
  rows: Standing[];
}

/** Box stats shown on a game page, in order, with their labels. */
export const BOX_STATS: readonly { key: string; label: string }[] = [
  { key: 'fieldGoalsMade-fieldGoalsAttempted', label: 'FG' },
  { key: 'fieldGoalPct', label: 'FG%' },
  { key: 'threePointFieldGoalsMade-threePointFieldGoalsAttempted', label: '3P' },
  { key: 'threePointFieldGoalPct', label: '3P%' },
  { key: 'freeThrowsMade-freeThrowsAttempted', label: 'FT' },
  { key: 'freeThrowPct', label: 'FT%' },
  { key: 'totalRebounds', label: 'Rebounds' },
  { key: 'offensiveRebounds', label: 'Offensive reb.' },
  { key: 'assists', label: 'Assists' },
  { key: 'steals', label: 'Steals' },
  { key: 'blocks', label: 'Blocks' },
  { key: 'totalTurnovers', label: 'Turnovers' },
  { key: 'pointsInPaint', label: 'Points in paint' },
  { key: 'fastBreakPoints', label: 'Fast-break pts' },
  { key: 'largestLead', label: 'Largest lead' },
];
