/**
 * npm run sync                         yesterday through a week out, boxes, standings, highlights
 * npm run backfill -- 2026-10-20       every day from there to yesterday (then boxes)
 * npm run backfill -- 2026-10-20 2026-11-30
 * npm run highlights | highlights:report
 */
import { server } from './league';

await server.cli(process.argv.slice(2));
