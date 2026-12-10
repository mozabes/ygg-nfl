/** Dates: a game's day is its Eastern calendar date. */

const easternDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/New_York',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** YYYY-MM-DD in Eastern time for an instant. */
export const easternDay = (at: Date | string = new Date()): string => easternDate.format(new Date(at));

/** Adds whole days to a YYYY-MM-DD. */
export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const isDay = (s: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

/** An NFL season is named for the year it starts: January and February games belong to the year before. */
export function seasonFor(day: string): number {
  const [y, m] = day.split('-').map(Number) as [number, number];
  return m >= 3 ? y : y - 1;
}

export const seasonLabel = (season: number): string => `${season} season`;
