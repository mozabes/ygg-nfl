/**
 * The schedule is weeks, not days. ESPN numbers them per season type: regular season (2) weeks
 * 1–18, then playoffs (3): 1 Wild Card, 2 Divisional, 3 Conference Championships, 4 Pro Bowl
 * (skipped: not a real game), 5 Super Bowl. The helpers come from @mozabes/ygg-sports.
 */
import { createWeeks, regularWeeks, type WeekDef } from '@mozabes/ygg-sports';

export type { WeekRef } from '@mozabes/ygg-sports';

export const REGULAR_WEEKS = 18;
export const PLAYOFF_ROUNDS = [1, 2, 3, 5] as const;
const ROUNDS: WeekDef[] = [
  { seasonType: 3, week: 1, name: 'Wild Card', short: 'Wild Card', slug: 'wild-card' },
  { seasonType: 3, week: 2, name: 'Divisional', short: 'Divisional', slug: 'divisional' },
  { seasonType: 3, week: 3, name: 'Conference Championships', short: 'Conference Championships', slug: 'conference' },
  { seasonType: 3, week: 5, name: 'Super Bowl', short: 'Super Bowl', slug: 'super-bowl' },
];

export const weeks = createWeeks([...regularWeeks(REGULAR_WEEKS), ...ROUNDS]);
export const { ALL_WEEKS, sameWeek, prevWeek, nextWeek, weekName, weekShort, weekSlug, parseWeekSlug } = weeks;
