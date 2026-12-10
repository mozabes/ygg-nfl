/** Dates: a game's day is its Eastern calendar date. */

export { addDays, easternDay, isDay } from '@mozabes/ygg-sports';

/** An NFL season is named for the year it starts: January and February games belong to the year before. */
export function seasonFor(day: string): number {
  const [y, m] = day.split('-').map(Number) as [number, number];
  return m >= 3 ? y : y - 1;
}

export const seasonLabel = (season: number): string => `${season} season`;
