import { createHighlightSync } from '@mozabes/ygg-sports/server';
import { NFL_CHANNEL_ID, matchHighlight } from '@ygg-nfl/shared';
import { oldestMissingHighlightDay, saveHighlight, uploads } from './db';
import { env } from './env';
import { quota } from './quota';

/** Matches every stored upload to games. Local only, no API calls, so it is safe to run often. */
export function matchStored(): number {
  let n = 0;
  for (const u of uploads.all()) {
    const m = matchHighlight(u.title, u.published);
    if (m && saveHighlight(m, u)) n++;
  }
  return n;
}

const sync = createHighlightSync({
  channelId: NFL_CHANNEL_ID,
  apiKey: env.YOUTUBE_API_KEY,
  quota,
  uploads,
  matchStored,
  oldestMissingDay: oldestMissingHighlightDay,
});

/** Newest uploads: the uploads playlist with an API key (paging while all are new), else the public feed. */
export const syncRecentHighlights = sync.syncRecent;
/** With an API key: walks the uploads playlist back to the oldest finished game missing highlights. */
export const backfillHighlights = sync.backfill;
