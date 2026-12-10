/**
 * YouTube Data API quota guard. The free quota is 10,000 units a day, reset at midnight Pacific.
 * We allow ourselves DAILY_BUDGET of it, count every unit, and stop calling until the reset if
 * the budget runs out or YouTube says the quota is exceeded. Visitors never cause calls: only
 * the scheduler and the CLI do, so usage does not grow with traffic.
 */
import { db } from './db';

export const DAILY_BUDGET = 2000;

db.exec(`CREATE TABLE IF NOT EXISTS api_usage (day TEXT PRIMARY KEY, units INTEGER NOT NULL DEFAULT 0, blocked INTEGER NOT NULL DEFAULT 0)`);

const pacificDay = (at = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit' }).format(at);

export class QuotaError extends Error {}

function today(): { units: number; blocked: boolean } {
  const r = db.prepare('SELECT units, blocked FROM api_usage WHERE day = ?').get(pacificDay()) as { units: number; blocked: number } | undefined;
  return { units: r?.units ?? 0, blocked: Boolean(r?.blocked) };
}

/** Call before each request. Throws QuotaError when we must not call today. */
export function spend(units: number): void {
  const t = today();
  if (t.blocked) throw new QuotaError('YouTube quota paused until midnight Pacific');
  if (t.units + units > DAILY_BUDGET) throw new QuotaError(`YouTube daily budget (${DAILY_BUDGET} units) used up`);
  db.prepare('INSERT INTO api_usage (day, units) VALUES (?, ?) ON CONFLICT (day) DO UPDATE SET units = units + excluded.units').run(pacificDay(), units);
}

/** YouTube said the quota is exceeded: stop until the reset. */
export function block(): void {
  db.prepare('INSERT INTO api_usage (day, blocked) VALUES (?, 1) ON CONFLICT (day) DO UPDATE SET blocked = 1').run(pacificDay());
}

export const usageToday = () => ({ day: pacificDay(), ...today(), budget: DAILY_BUDGET });
