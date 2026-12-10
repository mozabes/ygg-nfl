import { addDays, easternDay, team, type Game } from '@ygg-nfl/shared';

const time = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const zone = new Intl.DateTimeFormat(undefined, { timeZoneName: 'short' });
const longDay = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
const shortDay = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' });
const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'short', timeZone: 'UTC' });

/** "7:00 PM" in the viewer's own zone. */
export const tipTime = (iso: string) => time.format(new Date(iso));
export const zoneName = () => zone.formatToParts(new Date()).find((p) => p.type === 'timeZoneName')?.value ?? '';

/** YYYY-MM-DD as a calendar date (not shifted by the viewer's zone). */
const asDate = (day: string) => new Date(`${day}T12:00:00Z`);
export const formatLongDay = (day: string) => longDay.format(asDate(day));
export const formatShortDay = (day: string) => shortDay.format(asDate(day));
export const formatWeekday = (day: string) => weekday.format(asDate(day));

export function dayTitle(day: string): string {
  const today = easternDay();
  if (day === today) return 'Tonight';
  if (day === addDays(today, -1)) return 'Last night';
  if (day === addDays(today, 1)) return 'Tomorrow';
  return formatLongDay(day);
}

export const teamName = (abbr: string) => {
  const t = team(abbr);
  return t ? `${t.city} ${t.name}` : abbr;
};
export const shortName = (abbr: string) => team(abbr)?.name ?? abbr;

/** "Final", "Final/OT", "Q3 5:42", "Postponed", or the tip time. */
export function statusText(g: Game): string {
  if (g.state === 'pre') return /postpon|cancel/i.test(g.detail) ? g.detail : tipTime(g.start);
  return g.detail;
}

export const winner = (g: Game): string | null =>
  g.state === 'post' && g.homeScore !== null && g.awayScore !== null && g.homeScore !== g.awayScore
    ? g.homeScore > g.awayScore ? g.home : g.away
    : null;
