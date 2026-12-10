import { Hono } from 'hono';
import { easternDay, parseWeekSlug, seasonFor, team, type GameDetail, type WeekResponse } from '@ygg-nfl/shared';
import { boxFor, byesInWeek, currentWeek, gameById, gamesForTeam, gamesInWeek, highlightsFor, playoffGames, standingsAt, teamStatsBySeason } from './db';
import { liveBox } from './live';

const season = () => seasonFor(easternDay());

const api = new Hono()
  .get('/health', (c) => c.json({ ok: true }))
  .get('/weeks/:slug', (c) => {
    const s = season();
    const current = currentWeek(s) ?? { seasonType: 2, week: 1 };
    const slug = c.req.param('slug');
    const w = slug === 'current' ? current : parseWeekSlug(slug);
    if (!w) return c.json({ error: 'week must be 1–18, wild-card, divisional, conference or super-bowl' }, 400);
    const body: WeekResponse = { season: s, seasonType: w.seasonType, week: w.week, games: gamesInWeek(s, w), byes: byesInWeek(s, w), current };
    return c.json(body);
  })
  .get('/games/:id', async (c) => {
    const g = gameById(c.req.param('id'));
    if (!g) return c.json({ error: 'not found' }, 404);
    // A game in progress gets its box live (cached briefly); a finished one from the database.
    const box = g.state === 'in' ? await liveBox(g.id) : boxFor(g.id);
    const detail: GameDetail = { ...g, box, highlights: highlightsFor(g.id) };
    return c.json(detail);
  })
  .get('/standings', (c) => c.json(standingsAt()))
  .get('/playoffs', (c) => c.json({ season: season(), standings: standingsAt(), games: playoffGames(season()) }))
  .get('/teams/:abbr/games', (c) => {
    const t = team(c.req.param('abbr').toUpperCase());
    if (!t) return c.json({ error: 'not found' }, 404);
    const s = Number(c.req.query('season') ?? season());
    return c.json({ team: t.abbr, season: s, games: gamesForTeam(t.abbr, s), stats: teamStatsBySeason(t.abbr, s) });
  });

export const app = new Hono().route('/api', api);
export type AppType = typeof app;
