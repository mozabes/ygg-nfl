import { addDays, easternDay } from '@ygg-nfl/shared';
import { gamesOnDay } from './db';
import { backfillHighlights, syncRecentHighlights } from './highlights';
import { syncBoxes, syncDays, syncStandings } from './sync';

const TICK_MS = 30_000;
const FULL_EVERY_MS = 3 * 60 * 60 * 1000;
// ESPN posts broadcasters late (often the day before or the day of), so today and tomorrow refresh hourly.
const NEAR_EVERY_MS = 60 * 60 * 1000;

let lastFull = 0;
let lastNear = 0;
let lastFeed = 0;
let lastBackfill = 0;
const FEED_EVERY_MS = 10 * 60 * 1000;
const BACKFILL_EVERY_MS = 6 * 60 * 60 * 1000;
let running = false;

/** A game counts as live from two minutes before tip until the source calls it final. */
function liveDays(now: Date): string[] {
  const today = easternDay(now);
  const soon = new Date(now.getTime() + 2 * 60_000).toISOString();
  return [addDays(today, -1), today].filter((day) => gamesOnDay(day).some((g) => g.state !== 'post' && g.start <= soon));
}

async function tick(): Promise<void> {
  if (running) return;
  running = true;
  try {
    const now = new Date();
    if (now.getTime() - lastFull > FULL_EVERY_MS) {
      // Yesterday through a week out: catches late finals, postponements and new broadcast listings.
      await syncDays(addDays(easternDay(now), -1), 9);
      await syncBoxes();
      await syncStandings();
      lastFull = lastNear = now.getTime();
      console.log(`[sync] full sync done`);
      return;
    }
    // Highlights: NBA's feed holds only the newest 15 uploads, so poll it often; the API backfill
    // (only with YOUTUBE_API_KEY) catches anything the feed missed.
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
    if (now.getTime() - lastNear > NEAR_EVERY_MS) {
      await syncDays(easternDay(now), 2);
      lastNear = now.getTime();
    }
    const days = liveDays(now);
    if (days.length === 0) return;
    const before = days.flatMap(gamesOnDay).filter((g) => g.state === 'post').length;
    const games = await syncDays(days[0]!, days.length);
    const after = games.filter((g) => g.state === 'post').length;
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

/** Runs inside the server process: no cron. Full sync every 3 hours, today + tomorrow hourly, live scores every 30 s while games are on. */
export function startScheduler(): void {
  void tick();
  setInterval(() => void tick(), TICK_MS);
}
