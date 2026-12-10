import { addDays, easternDay, type Game } from '@ygg-nfl/shared';
import { gameById, gamesNeedingBox, saveBox, saveGames, saveStandings } from './db';
import * as espn from './espn';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Pulls `count` days starting at `from`, one request per day, a little apart. */
export async function syncDays(from: string, count: number, gapMs = 250): Promise<Game[]> {
  const all: Game[] = [];
  for (let i = 0; i < count; i++) {
    const games = await espn.scoreboard(addDays(from, i));
    saveGames(games);
    all.push(...games);
    if (i < count - 1) await sleep(gapMs);
  }
  return all;
}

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
  if (rows.length === 30) saveStandings(easternDay(), rows);
}
