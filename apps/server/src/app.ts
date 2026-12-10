import { Hono } from 'hono';
import { easternDay, isDay, seasonFor, team, type GameDetail } from '@ygg-nfl/shared';
import { boxFor, gameById, gamesForTeam, gamesOnDay, highlightsFor, nextGameDay, standingsAt } from './db';
import { liveBox } from './live';

const api = new Hono()
  .get('/health', (c) => c.json({ ok: true }))
  .get('/games', (c) => {
    const day = c.req.query('day') ?? easternDay();
    if (!isDay(day)) return c.json({ error: 'day must be YYYY-MM-DD' }, 400);
    const games = gamesOnDay(day);
    // An empty day says where the next slate is, so the page can show it instead of nothing.
    return c.json({ day, games, nextDay: games.length === 0 ? nextGameDay(day) : null });
  })
  .get('/games/:id', async (c) => {
    const g = gameById(c.req.param('id'));
    if (!g) return c.json({ error: 'not found' }, 404);
    // A game in progress gets its box live (cached briefly); a finished one from the database.
    const box = g.state === 'in' ? await liveBox(g.id) : boxFor(g.id);
    const detail: GameDetail = { ...g, box, highlights: highlightsFor(g.id) };
    return c.json(detail);
  })
  .get('/standings', (c) => {
    const day = c.req.query('day');
    if (day && !isDay(day)) return c.json({ error: 'day must be YYYY-MM-DD' }, 400);
    return c.json(standingsAt(day));
  })
  .get('/teams/:abbr/games', (c) => {
    const t = team(c.req.param('abbr').toUpperCase());
    if (!t) return c.json({ error: 'not found' }, 404);
    const season = Number(c.req.query('season') ?? seasonFor(easternDay()));
    return c.json({ team: t.abbr, season, games: gamesForTeam(t.abbr, season) });
  });

export const app = new Hono().route('/api', api);
export type AppType = typeof app;
