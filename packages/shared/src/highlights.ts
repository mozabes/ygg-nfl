import { TEAMS } from './teams';

/**
 * Matches NBA YouTube upload titles to games. The channel titles game highlights like
 *   "CELTICS at HAWKS | EMIRATES NBA CUP 🏆 | FULL GAME HIGHLIGHTS | December 8, 2026"
 *   "EXTENDED: SPURS at GRIZZLIES | FULL GAME HIGHLIGHTS | December 8, 2026"
 * Anything else (clips, recaps, top plays) returns null.
 */
export interface HighlightMatch {
  away: string;
  home: string;
  /** The game's Eastern day, YYYY-MM-DD. */
  day: string;
  kind: 'full' | 'extended';
}

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

/** Edit distance, for the channel's occasional typos ("PELCIANS"). */
function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j]!;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return row[b.length]!;
}

/** Exact nickname first; otherwise the single closest one within 2 edits (never ambiguous). */
const byNick = (nick: string): string | undefined => {
  const n = nick.trim().toLowerCase().replace(/\s+/g, ' ');
  const exact = TEAMS.find((t) => t.name.toLowerCase() === n);
  if (exact) return exact.abbr;
  const close = TEAMS.map((t) => ({ abbr: t.abbr, d: distance(n, t.name.toLowerCase()) })).filter((x) => x.d <= 2);
  return close.length === 1 ? close[0]!.abbr : undefined;
};

export function matchHighlight(title: string): HighlightMatch | null {
  if (!/FULL GAME HIGHLIGHTS/i.test(title)) return null;
  const parts = title.split('|').map((p) => p.trim());
  const head = parts[0] ?? '';
  const m = /^(EXTENDED:\s*)?(.+?)\s+(?:at|vs\.?|@)\s+(.+)$/i.exec(head);
  const d = /([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})/.exec(parts[parts.length - 1] ?? '');
  if (!m || !d) return null;
  const away = byNick(m[2]!);
  const home = byNick(m[3]!);
  const month = MONTHS.indexOf(d[1]!.toLowerCase());
  if (!away || !home || month < 0) return null;
  const day = `${d[3]}-${String(month + 1).padStart(2, '0')}-${d[2]!.padStart(2, '0')}`;
  return { away, home, day, kind: m[1] ? 'extended' : 'full' };
}

/** NBA's YouTube channel, and its uploads playlist (UC… → UU…). */
export const NBA_CHANNEL_ID = 'UCWJ2lWNubArHWmf3FIHbfcQ';
export const NBA_UPLOADS_PLAYLIST = `UU${NBA_CHANNEL_ID.slice(2)}`;
