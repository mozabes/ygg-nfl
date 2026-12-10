import { addDays, easternDay, matchHighlight } from '@ygg-nfl/shared';
import { allUploads, oldestMissingHighlightDay, oldestUpload, saveHighlight, saveUploads } from './db';
import { env } from './env';
import { QuotaError } from './quota';
import * as yt from './youtube';

/** Matches every stored upload to games. Local only, no API calls, so it is safe to run often. */
export function matchStored(): number {
  let n = 0;
  for (const u of allUploads()) {
    const m = matchHighlight(u.title);
    if (!m) continue;
    // Titles normally carry the game's date. If not, the game ended the day it was posted
    // (Eastern) or the day before (late games are posted after midnight).
    const days = m.day ? [m.day] : [easternDay(u.published), addDays(easternDay(u.published), -1)];
    if (days.some((day) => saveHighlight({ ...m, day }, u))) n++;
  }
  return n;
}

/**
 * Newest uploads. With an API key, reads the uploads playlist (1 unit a page) and keeps paging
 * while every video on the page is new, so nothing slips past between checks. Without a key, or
 * when the quota is paused, falls back to the public feed (newest 15).
 */
export async function syncRecentHighlights(): Promise<number> {
  if (env.YOUTUBE_API_KEY) {
    try {
      let token: string | undefined;
      for (let page = 0; page < 10; page++) {
        const { items, next } = await yt.uploadsPage(env.YOUTUBE_API_KEY, token);
        const fresh = saveUploads(items);
        if (fresh < items.length || !next) break;
        token = next;
      }
      return matchStored();
    } catch (e) {
      if (!(e instanceof QuotaError)) throw e;
      console.warn(`[highlights] ${e.message}; using the public feed`);
    }
  }
  saveUploads(await yt.feed());
  return matchStored();
}

/**
 * With an API key: walks the uploads playlist back until it is older than the oldest finished
 * game missing highlights (and older than anything already stored). At most 400 pages.
 */
export async function backfillHighlights(): Promise<number> {
  const key = env.YOUTUBE_API_KEY;
  const missing = oldestMissingHighlightDay();
  if (!key || !missing) return matchStored();
  const stop = `${addDays(missing, -1)}T00:00:00Z`;
  const have = oldestUpload();
  if (have && have <= stop) return matchStored();
  let token: string | undefined;
  for (let page = 0; page < 400; page++) {
    const { items, next } = await yt.uploadsPage(key, token);
    saveUploads(items);
    const last = items[items.length - 1];
    if (!next || !last || last.published < stop) break;
    token = next;
  }
  return matchStored();
}
