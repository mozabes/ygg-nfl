/**
 * npm run sync                         yesterday through a week out, boxes, standings
 * npm run backfill -- 2026-10-20       every day from there to yesterday (then boxes)
 * npm run backfill -- 2026-10-20 2026-11-30
 */
import { addDays, easternDay, isDay } from '@ygg-nfl/shared';
import { matchHighlight } from '@ygg-nfl/shared';
import { allUploads, countFinishedGames, gamesMissingHighlights } from './db';
import { backfillHighlights, matchStored, syncRecentHighlights } from './highlights';
import { usageToday } from './quota';
import { syncBoxes, syncDays, syncStandings } from './sync';

const [cmd, a, b] = process.argv.slice(2);

const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000) + 1;

if (cmd === 'sync') {
  const games = await syncDays(addDays(easternDay(), -1), 9);
  const boxes = await syncBoxes();
  await syncStandings();
  const hl = (await syncRecentHighlights()) + (await backfillHighlights());
  console.log(`${games.length} games, ${boxes} new boxes, standings saved, ${hl} highlights`);
} else if (cmd === 'backfill' && a && isDay(a)) {
  const to = b && isDay(b) ? b : addDays(easternDay(), -1);
  const n = days(a, to);
  console.log(`backfilling ${n} days, ${a} to ${to}`);
  const games = await syncDays(a, n, 400);
  console.log(`${games.length} games saved; fetching boxes (this takes a while)`);
  console.log(`${await syncBoxes()} boxes saved`);
} else if (cmd === 'highlights') {
  await syncRecentHighlights();
  await backfillHighlights();
  report();
} else if (cmd === 'highlights:report') {
  matchStored();
  report();
} else {
  console.error('usage: cli.ts sync | backfill <from YYYY-MM-DD> [to YYYY-MM-DD] | highlights | highlights:report');
  process.exit(1);
}

/** Coverage, what is still missing, and highlight-looking titles the matcher doesn't understand. */
function report() {
  const missing = gamesMissingHighlights();
  const total = countFinishedGames();
  const uploads = allUploads();
  console.log(`${total - missing.length} of ${total} finished games have full highlights; ${uploads.length} uploads stored`);
  if (missing.length) console.log(`missing:\n${missing.map((g) => `  ${g.day} ${g.away} at ${g.home}`).join('\n')}`);
  const odd = uploads.filter((u) => /highlights/i.test(u.title) && !matchHighlight(u.title)).map((u) => `  ${u.published.slice(0, 10)}  ${u.title}`);
  if (odd.length) console.log(`highlight titles not matched (${odd.length}):\n${odd.join('\n')}`);
  const u = usageToday();
  console.log(`YouTube quota today (${u.day} Pacific): ${u.units} of ${u.budget} units${u.blocked ? ', paused' : ''}`);
}
