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
  /** 1 preseason, 2 regular season, 3 playoffs (ESPN's numbering). */
  seasonType: number;
  /** Week within the season type: 1–18, or the playoff round (see weeks.ts). */
  week: number;
  /** ISO time of kickoff, UTC. */
  start: string;
  /** Eastern date of kickoff, YYYY-MM-DD. */
  day: string;
  home: string;
  away: string;
  homeScore: number | null;
  awayScore: number | null;
  state: GameState;
  /** "Final", "Final/OT", "3rd 5:42", "Sun, December 14th at 1:00 PM EST". */
  detail: string;
  /** Points per quarter, home and away. Overtime is period 5. */
  homeLines: number[];
  awayLines: number[];
  homeRecord: string | null;
  awayRecord: string | null;
  venue: string | null;
  broadcasts: Broadcast[];
  /** YouTube video id of the NFL's game highlights, once posted. */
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
  conf: 'AFC' | 'NFC';
  /** ESPN's playoff seed in the conference (1–16, tiebreakers included). 1–7 are in. */
  seed: number;
  wins: number;
  losses: number;
  ties: number;
  pct: string;
  pointsFor: number;
  pointsAgainst: number;
  streak: string;
  home: string;
  road: string;
  divRecord: string;
  confRecord: string;
  /** ESPN's clinch mark: z bye, y division, x playoff berth, * home field, e eliminated; '' none. */
  clincher: string;
}

export interface StandingsResponse {
  /** The day the snapshot was taken (Eastern), or null before the first one. */
  day: string | null;
  rows: Standing[];
}

/** A week's games, plus the teams on bye. */
export interface WeekResponse {
  season: number;
  seasonType: number;
  week: number;
  games: Game[];
  byes: string[];
  /** The week the site opens on: the first with a game not yet final. */
  current: { seasonType: number; week: number };
}

/** Team box stats shown on a game page, in order, with their labels. */
export const BOX_STATS: readonly { key: string; label: string }[] = [
  { key: 'totalYards', label: 'Total yards' },
  { key: 'netPassingYards', label: 'Passing' },
  { key: 'completionAttempts', label: 'Comp/Att' },
  { key: 'rushingYards', label: 'Rushing' },
  { key: 'rushingAttempts', label: 'Rushes' },
  { key: 'yardsPerPlay', label: 'Yards per play' },
  { key: 'firstDowns', label: 'First downs' },
  { key: 'thirdDownEff', label: '3rd down' },
  { key: 'fourthDownEff', label: '4th down' },
  { key: 'redZoneAttempts', label: 'Red zone' },
  { key: 'turnovers', label: 'Turnovers' },
  { key: 'sacksYardsLost', label: 'Sacks-yards' },
  { key: 'totalPenaltiesYards', label: 'Penalties' },
  { key: 'possessionTime', label: 'Possession' },
];
