import { addDays, ALL_WEEKS, easternDay, seasonFor, type Game, type WeekRef } from '@ygg-nfl/shared';
import { currentWeek, gameById, gamesNeedingBox, saveBox, saveByes, saveGames, saveStandings } from './db';
import * as espn from './espn';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The season being played, per ESPN (falls back to the calendar). */
export async function liveSeason(): Promise<{ season: number; week: WeekRef | null }> {
  try {
    const { current } = await espn.scoreboard(0);
    const t = current.seasonType === 3 ? 3 : 2;
    return { season: current.season || seasonFor(easternDay()), week: current.seasonType === 1 ? { seasonType: 2, week: 1 } : { seasonType: t, week: current.week } };
  } catch {
    return { season: seasonFor(easternDay()), week: null };
  }
}

/** Pulls each week given, one request each, a little apart. */
export async function syncWeeks(season: number, weeks: readonly WeekRef[], gapMs = 250): Promise<Game[]> {
  const all: Game[] = [];
  for (const [i, w] of weeks.entries()) {
    const { games, byes } = await espn.scoreboard(season, w);
    saveGames(games);
    if (w.seasonType === 2) saveByes(season, w, byes);
    all.push(...games);
    if (i < weeks.length - 1) await sleep(gapMs);
  }
  return all;
}

/** The current week and the ones either side: late finals, flexed games, new broadcast listings. */
export async function syncAroundCurrent(): Promise<Game[]> {
  const { season, week } = await liveSeason();
  const at = week ?? currentWeek(season) ?? ALL_WEEKS[0]!;
  const i = Math.max(0, ALL_WEEKS.findIndex((w) => w.seasonType === at.seasonType && w.week === at.week));
  return syncWeeks(season, ALL_WEEKS.slice(Math.max(0, i - 1), i + 2));
}

/** Every week of a season (23 requests). */
export const syncSeason = (season: number) => syncWeeks(season, ALL_WEEKS, 400);

/** Fetches the team box for each finished game that lacks one. Gives up on a game after 3 days. */
export async function syncBoxes(): Promise<number> {
  let n = 0;
  const today = easternDay();
  for (const id of gamesNeedingBox()) {
    const box = await espn.teamBox(id);
    if (box.length === 2) {
      saveBox(id, box);
      n++;
    } else {
      const g = gameById(id);
      if (!g || g.day < addDays(today, -3)) saveBox(id, []);
    }
    await sleep(250);
  }
  return n;
}

export async function syncStandings(): Promise<void> {
  const rows = await espn.standings();
  if (rows.length === 32) saveStandings(easternDay(), rows);
}
