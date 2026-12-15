/**
 * ygg-nfl's server: everything that is the NFL's. The database, week-by-week sync, scheduler, API
 * and serving come from @mozabes/ygg-sports/server; this says which ESPN feed, the weeks, how a
 * standings row reads, how NFL highlight titles name games, and the playoffs endpoint.
 */
import { createSportsServer, type ServerLeague } from '@mozabes/ygg-sports/server';
import { matchHighlight, NFL_CHANNEL_ID, seasonFor, teamByEspnId, TEAMS, weeks, type Game, type Standing } from '@ygg-nfl/shared';

const league: ServerLeague<Game, Standing> = {
  id: 'ygg-nfl',
  port: 4002,
  schedule: 'week',
  weeks,
  teamCount: TEAMS.length,
  seasonFor,
  teamStats: true,
  espn: {
    sport: 'football/nfl',
    abbrFor: (id) => teamByEspnId(id)?.abbr,
    // By conference, seeded 1–16 the way ESPN seeds it (tiebreakers included).
    standingsRow: (abbr, s, path) => ({
      team: abbr,
      conf: /NFC|^National/.test(path[0] ?? '') ? 'NFC' : 'AFC',
      seed: s.value('playoffSeed'),
      wins: s.value('wins'),
      losses: s.value('losses'),
      ties: s.value('ties'),
      pct: s.shown('winPercent'),
      pointsFor: s.value('pointsFor'),
      pointsAgainst: s.value('pointsAgainst'),
      streak: s.shown('streak'),
      home: s.shown('Home'),
      road: s.shown('Road'),
      divRecord: s.shown('vs. Div.') || s.shown('divisionRecord'),
      confRecord: s.shown('vs. Conf.'),
      clincher: s.shown('clincher'),
    }),
  },
  highlights: {
    channelId: NFL_CHANNEL_ID,
    match(title, published) {
      const m = matchHighlight(title, published);
      if (!m) return null;
      // A week in the title names the game; without one, the pair's latest game before the upload.
      return m.week && m.season !== null
        ? { teams: m.teams, kind: m.kind, week: { season: m.season, seasonType: m.seasonType, week: m.week } }
        : { teams: m.teams, kind: m.kind };
    },
  },
  routes(api, { store, season }) {
    api.get('/playoffs', (c) =>
      c.json({ season: season(), standings: store.standingsAt(), games: store.games('WHERE g.season = ? AND g.season_type = 3 ORDER BY g.week, g.start', season()) }),
    );
  },
};

export const server = createSportsServer(league, import.meta.url);
