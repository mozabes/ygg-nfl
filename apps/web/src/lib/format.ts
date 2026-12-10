import { team, type Game } from '@ygg-nfl/shared';

const time = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
const zone = new Intl.DateTimeFormat(undefined, { timeZoneName: 'short' });
const longDay = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
const shortDay = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' });
const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'short', timeZone: 'UTC' });
const weekdayShort = new Intl.DateTimeFormat(undefined, { weekday: 'short' });

/** "7:00 PM" in the viewer's own zone. */
export const tipTime = (iso: string) => time.format(new Date(iso));
export const zoneName = () => zone.formatToParts(new Date()).find((p) => p.type === 'timeZoneName')?.value ?? '';

/** YYYY-MM-DD as a calendar date (not shifted by the viewer's zone). */
const asDate = (day: string) => new Date(`${day}T12:00:00Z`);
export const formatLongDay = (day: string) => longDay.format(asDate(day));
export const formatShortDay = (day: string) => shortDay.format(asDate(day));
export const formatWeekday = (day: string) => weekday.format(asDate(day));

const slotDay = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
const etParts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', hourCycle: 'h23' });

/** The broadcast window a kickoff falls in, named the way the league does. */
export function primetime(iso: string): string | null {
  const p = etParts.formatToParts(new Date(iso));
  const wd = p.find((x) => x.type === 'weekday')?.value;
  const h = Number(p.find((x) => x.type === 'hour')?.value);
  if (h < 19) return null;
  return wd === 'Thu' ? 'Thursday Night' : wd === 'Sun' ? 'Sunday Night' : wd === 'Mon' ? 'Monday Night' : `${wd} night`;
}

export interface Slot {
  key: string;
  /** "Sunday, Dec 14 · 1:00 PM" in the viewer's zone. */
  label: string;
  /** "Sunday Night" etc. for primetime windows. */
  primetime: string | null;
  games: Game[];
}

/** Games grouped by kickoff time, in order. */
export function slots(games: Game[]): Slot[] {
  const out: Slot[] = [];
  for (const g of [...games].sort((a, b) => a.start.localeCompare(b.start))) {
    const last = out[out.length - 1];
    if (last && last.key === g.start) last.games.push(g);
    else out.push({ key: g.start, label: `${slotDay.format(new Date(g.start))} · ${tipTime(g.start)}`, primetime: primetime(g.start), games: [g] });
  }
  return out;
}

const rangeFmt = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
/** "Dec 10 – Dec 15" from the first to the last kickoff. */
export function weekRange(games: Game[]): string {
  if (games.length === 0) return '';
  const starts = games.map((g) => g.start).sort();
  const a = rangeFmt.format(new Date(starts[0]!));
  const b = rangeFmt.format(new Date(starts[starts.length - 1]!));
  return a === b ? a : `${a} – ${b}`;
}

export const teamName = (abbr: string) => {
  const t = team(abbr);
  return t ? `${t.city} ${t.name}` : abbr;
};
export const shortName = (abbr: string) => team(abbr)?.name ?? abbr;

/** "Final", "Final/OT", "3rd 5:42", "Postponed", or the kickoff day and time. */
export function statusText(g: Game): string {
  if (g.state === 'pre') {
    if (/postpon|cancel/i.test(g.detail)) return g.detail;
    // Late-season games wait for flex scheduling: ESPN says TBD and parks them at midnight ET.
    if (/TBD/i.test(g.detail)) return 'Time TBD';
    return `${weekdayShort.format(new Date(g.start))} ${tipTime(g.start)}`;
  }
  return g.detail;
}

export const winner = (g: Game): string | null =>
  g.state === 'post' && g.homeScore !== null && g.awayScore !== null && g.homeScore !== g.awayScore
    ? g.homeScore > g.awayScore ? g.home : g.away
    : null;

const longDateFmt = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
/** "Sunday, Dec 7" for a kickoff, in the viewer's zone. */
export const longDate = (iso: string) => longDateFmt.format(new Date(iso));
