/** Shapes the server returns and the web app reads. */

import type { Game as SportsGame, GameDetail as SportsGameDetail, StandingsResponse as SportsStandings, WeekResponse as SportsWeek } from '@mozabes/ygg-sports';

export type { Broadcast, BroadcastScope, GameState, Highlight, PlayerGroup, PlayerLine, TeamBox } from '@mozabes/ygg-sports';

/** A game: always in a week (regular season 1–18, playoff rounds 1–5). */
export interface Game extends SportsGame {
  week: number;
}
export type GameDetail = SportsGameDetail<Game>;
export type StandingsResponse = SportsStandings<Standing>;
export type WeekResponse = SportsWeek<Game>;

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

/** Team box stats shown on a game page, in order, with their labels. */
export const BOX_STATS: readonly { key: string; label: string; lowerIsBetter?: boolean }[] = [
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
  { key: 'turnovers', label: 'Turnovers', lowerIsBetter: true },
  { key: 'sacksYardsLost', label: 'Sacks-yards', lowerIsBetter: true },
  { key: 'totalPenaltiesYards', label: 'Penalties', lowerIsBetter: true },
  { key: 'possessionTime', label: 'Possession' },
];
