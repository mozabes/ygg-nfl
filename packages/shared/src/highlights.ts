import { easternDay, seasonFor } from './days';
import { TEAMS } from './teams';

/**
 * Matches NFL YouTube upload titles to games. The channel titles game highlights like
 *   "Dallas Cowboys vs Seattle Seahawks Game Highlights | 2026 NFL Season Week 13"
 * and playoff ones with the round in place of the week. Team order isn't reliable, so a match is
 * the pair of teams plus the season and week. Anything else (previews, clips, shows) returns null.
 */
export interface HighlightMatch {
  /** The two teams, either order. */
  teams: [string, string];
  season: number;
  seasonType: 2 | 3;
  /** 0 when the title gives no week: then the game is the pair's most recent before `published`. */
  week: number;
  kind: 'full' | 'extended';
}

const ROUND_WORDS: [RegExp, number][] = [
  [/wild\s*card/i, 1],
  [/divisional/i, 2],
  [/conference|championship|AFC Champ|NFC Champ/i, 3],
  [/super bowl/i, 5],
];

/** Edit distance, for the channel's occasional typos ("Cincinatti", "New Orleans Saint"). */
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

/** "Dallas Cowboys", "Cowboys" or "Dallas" (when only one team has that city) → DAL; small typos forgiven. */
function byName(raw: string): string | undefined {
  const n = raw.trim().toLowerCase().replace(/\s+/g, ' ');
  const full = TEAMS.find((t) => `${t.city} ${t.name}`.toLowerCase() === n || t.name.toLowerCase() === n);
  if (full) return full.abbr;
  const cities = TEAMS.filter((t) => t.city.toLowerCase() === n);
  if (cities.length === 1) return cities[0]!.abbr;
  const close = TEAMS.filter((t) => distance(n, `${t.city} ${t.name}`.toLowerCase()) <= 2 || distance(n, t.name.toLowerCase()) <= 1);
  return close.length === 1 ? close[0]!.abbr : undefined;
}

/** `published` (the upload time) fills in the season when the title leaves it out. */
export function matchHighlight(title: string, published?: string): HighlightMatch | null {
  if (!/Highlights|FULL GAME/i.test(title) || /preview|recap|breakdown|top plays|every touchdown/i.test(title)) return null;
  const head = title.split('|')[0]!.trim();
  // Words between the matchup and "Game Highlights": "Thanksgiving Day", "Christmas Day", "Extended".
  const m = /^(Extended:\s*)?(.+?)\s+(?:vs\.?|at|@)\s+(.+?)\s+(?:(?:Thanksgiving|Christmas|Black Friday|New Year'?s?)(?:\s+Day)?\s+)?(?:Extended\s+)?(?:(?:Game\s+)?Highlights|FULL GAME)\b/i.exec(head);
  if (!m) return null;
  // A hook in front ("CARDINAL COMEBACK! Arizona Cardinals"): drop leading words until a team fits.
  const words = m[2]!.split(/\s+/);
  let a: string | undefined;
  for (let i = 0; i < words.length && !a; i++) a = byName(words.slice(i).join(' '));
  const b = byName(m[3]!);
  if (!a || !b || a === b) return null;
  const year = /\b(20\d\d)\b/.exec(title);
  const season = year ? Number(year[1]) : published ? seasonFor(easternDay(published)) : null;
  if (!season) return null;
  // A full game replay is the long cut: stored as extended, so real highlights stay first.
  const kind = m[1] || /extended|full game/i.test(head) ? 'extended' : 'full';
  const wk = /Week\s+(\d{1,2})/i.exec(title);
  if (wk) return { teams: [a, b], season, seasonType: 2, week: Number(wk[1]), kind };
  const round = ROUND_WORDS.find(([re]) => re.test(title.slice(head.length)));
  if (round) return { teams: [a, b], season, seasonType: 3, week: round[1], kind };
  return { teams: [a, b], season, seasonType: 2, week: 0, kind };
}

/** The NFL's YouTube channel, and its uploads playlist (UC… → UU…). */
export const NFL_CHANNEL_ID = 'UCDVYQ4Zhbm3S2dlz7P1GBDg';
export const NFL_UPLOADS_PLAYLIST = `UU${NFL_CHANNEL_ID.slice(2)}`;
