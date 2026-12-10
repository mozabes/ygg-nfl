/**
 * npm run sync          the current week and the ones either side, boxes, standings, highlights
 * npm run backfill      every week of the season so far (23 requests), then boxes
 */
import { easternDay, matchHighlight, seasonFor, weekName } from '@ygg-nfl/shared';
import { uploads as uploadStore, countFinishedGames, gamesMissingHighlights } from './db';
import { backfillHighlights, matchStored, syncRecentHighlights } from './highlights';
import { quota } from './quota';
import { liveSeason, syncAroundCurrent, syncBoxes, syncSeason, syncStandings } from './sync';

const [cmd, a] = process.argv.slice(2);

if (cmd === 'sync') {
  const games = await syncAroundCurrent();
  const boxes = await syncBoxes();
  await syncStandings();
  const hl = (await syncRecentHighlights()) + (await backfillHighlights());
  console.log(`${games.length} games, ${boxes} new boxes, standings saved, ${hl} highlights`);
} else if (cmd === 'backfill') {
  const season = a ? Number(a) : (await liveSeason()).season || seasonFor(easternDay());
  console.log(`backfilling the ${season} season, week by week`);
  const games = await syncSeason(season);
  console.log(`${games.length} games saved; fetching boxes (this takes a while)`);
  console.log(`${await syncBoxes()} boxes saved`);
  await syncStandings();
} else if (cmd === 'highlights') {
  await syncRecentHighlights();
  await backfillHighlights();
  report();
} else if (cmd === 'highlights:report') {
  matchStored();
  report();
} else {
  console.error('usage: cli.ts sync | backfill [season] | highlights | highlights:report');
  process.exit(1);
}

/** Coverage, what is still missing, and highlight-looking titles the matcher doesn't understand. */
function report() {
  const missing = gamesMissingHighlights();
  const total = countFinishedGames();
  const uploads = uploadStore.all();
  console.log(`${total - missing.length} of ${total} finished games have highlights; ${uploads.length} uploads stored`);
  if (missing.length) console.log(`missing:\n${missing.map((g) => `  ${weekName({ seasonType: g.seasonType as 2 | 3, week: g.week })}  ${g.away} at ${g.home}`).join('\n')}`);
  const odd = uploads.filter((u) => /game highlights/i.test(u.title) && !matchHighlight(u.title, u.published)).map((u) => `  ${u.published.slice(0, 10)}  ${u.title}`);
  if (odd.length) console.log(`highlight titles not matched (${odd.length}):\n${odd.join('\n')}`);
  const u = quota.usageToday();
  console.log(`YouTube quota today (${u.day} Pacific): ${u.units} of ${u.budget} units${u.blocked ? ', paused' : ''}`);
}
