import { easternDay, seasonFor } from '@ygg-nfl/shared';
import { currentWeek, gamesInWeek } from './db';
import { backfillHighlights, syncRecentHighlights } from './highlights';
import { syncAroundCurrent, syncBoxes, syncStandings, syncWeeks } from './sync';

const TICK_MS = 30_000;
const FULL_EVERY_MS = 3 * 60 * 60 * 1000;
const FEED_EVERY_MS = 10 * 60 * 1000;
const BACKFILL_EVERY_MS = 6 * 60 * 60 * 1000;

let lastFull = 0;
let lastFeed = 0;
let lastBackfill = 0;
let running = false;

async function tick(): Promise<void> {
  if (running) return;
  running = true;
  try {
    const now = new Date();
    if (now.getTime() - lastFull > FULL_EVERY_MS) {
      await syncAroundCurrent();
      await syncBoxes();
      await syncStandings();
      lastFull = now.getTime();
      console.log('[sync] full sync done');
      return;
    }
    if (now.getTime() - lastFeed > FEED_EVERY_MS) {
      lastFeed = now.getTime();
      const n = await syncRecentHighlights().catch((e: unknown) => (console.error('[highlights]', e instanceof Error ? e.message : e), 0));
      if (n) console.log(`[highlights] ${n} games matched`);
    }
    if (now.getTime() - lastBackfill > BACKFILL_EVERY_MS) {
      lastBackfill = now.getTime();
      const n = await backfillHighlights().catch((e: unknown) => (console.error('[highlights]', e instanceof Error ? e.message : e), 0));
      if (n) console.log(`[highlights] ${n} games matched after backfill`);
    }
    // Live: a game counts from two minutes before kickoff until the source calls it final.
    const season = seasonFor(easternDay(now));
    const week = currentWeek(season);
    if (!week) return;
    const soon = new Date(now.getTime() + 2 * 60_000).toISOString();
    const games = gamesInWeek(season, week);
    if (!games.some((g) => g.state !== 'post' && g.start <= soon)) return;
    const before = games.filter((g) => g.state === 'post').length;
    const after = (await syncWeeks(season, [week])).filter((g) => g.state === 'post').length;
    if (after > before) {
      await syncBoxes();
      await syncStandings();
      console.log(`[sync] ${after - before} game(s) went final`);
    }
  } catch (e) {
    console.error('[sync]', e instanceof Error ? e.message : e);
  } finally {
    running = false;
  }
}

/** Runs inside the server process: no cron. Full sync every 3 hours, live scores every 30 s while a game is on. */
export function startScheduler(): void {
  void tick();
  setInterval(() => void tick(), TICK_MS);
}
