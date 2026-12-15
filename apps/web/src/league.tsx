/**
 * ygg-nfl's web app: what @mozabes/ygg-sports/ui needs to know about the NFL. The NFL keeps its own
 * layouts (the week of game cards, its game page, standings, playoffs), passed to SportsApp as pages;
 * the data, routing, prefs and theme come from the shared app.
 */
import type { UiLeague } from '@mozabes/ygg-sports/ui';
import {
  BOX_STATS, classify, CONFERENCES, DIVISIONS, MARKETS, record, resolveWatch, seasonFor, seasonLabel, serviceLabel, SERVICES, TEAMS, weeks,
  type Game, type ServiceId, type Standing,
} from '@ygg-nfl/shared';
import { prefs } from './lib/prefs';
import * as theme from './lib/theme';

const div = (abbr: string) => TEAMS.find((t) => t.abbr === abbr);

export const league: UiLeague<Game, Standing, ServiceId> = {
  id: 'ygg-nfl',
  name: 'NFL',
  highlightsFrom: 'the NFL',
  schedule: 'week',
  weeks,
  teams: TEAMS,
  teamGroups: CONFERENCES.flatMap((c) => DIVISIONS.map((d) => ({ label: `${c} ${d}`, teams: TEAMS.filter((t) => t.conf === c && t.div === d) }))),
  seasonFor,
  seasonLabel,
  days: { today: 'Today', yesterday: 'Yesterday', tomorrow: 'Tomorrow' },
  neighbors: 'today',
  watch: {
    resolve: resolveWatch,
    services: SERVICES,
    markets: MARKETS,
    marketHelp: 'Sunday afternoon games of teams in your market are on your local CBS or FOX station; everything else regional is on Sunday Ticket.',
    classify,
    serviceLabel,
    postedHint: 'Broadcasters are usually posted a few days before the game.',
  },
  prefs,
  theme,
  game: {
    periods: { min: 4, name: (i) => (i < 4 ? String(i + 1) : 'OT') },
    boxStats: BOX_STATS,
    highlightLabel: (h) => `${h.kind === 'extended' ? 'Extended highlights' : 'Game highlights'} on YouTube`,
    // The NFL blocks embedding its videos, so the thumbnail opens YouTube.
    embed: false,
    embedNote: 'Roger Goodell sniffs his own farts and won’t let you play this here. Clicking will take you to YouTube.',
  },
  standings: {
    sections: (rows) =>
      CONFERENCES.map((c) => ({
        title: c,
        tables: DIVISIONS.map((d) => ({ title: `${c} ${d}`, rows: rows.filter((r) => r.conf === c && div(r.team)?.div === d).sort((a, b) => a.seed - b.seed) })),
      })),
    teamLabel: 'name',
    columns: [
      { label: 'W', value: (s) => s.wins },
      { label: 'L', value: (s) => s.losses },
      { label: 'T', value: (s) => s.ties },
      { label: 'Pct', value: (s) => s.pct },
      { label: 'PF', value: (s) => s.pointsFor },
      { label: 'PA', value: (s) => s.pointsAgainst },
      { label: 'Div', value: (s) => s.divRecord },
      { label: 'Conf', value: (s) => s.confRecord },
      { label: 'Strk', value: (s) => s.streak },
    ],
    footnote: () => 'Seven teams per conference make the playoffs: four division winners and three wild cards.',
    teamSummary: (abbr, s) => {
      const t = div(abbr);
      if (!t) return '';
      return s ? `${record(s)} · ${t.conf} ${t.div} · seed ${s.seed} in the ${t.conf}${s.streak ? ` · ${s.streak}` : ''}` : `${t.conf} ${t.div}`;
    },
  },
  bracket: {
    title: 'Playoffs',
    spec: {
      sides: ['AFC', 'NFC'],
      rounds: [{ name: 'Wild Card', bestOf: 1 }, { name: 'Divisional', bestOf: 1 }, { name: 'Conference Championship', bestOf: 1 }],
      final: { name: 'Super Bowl', bestOf: 1 },
      // ESPN's notes: "AFC Wild Card Playoffs", "NFC Divisional Playoffs", "AFC Championship", "Super Bowl LX".
      place(g) {
        if (/^Super Bowl/.test(g.note ?? '')) return 'final';
        const m = /^(AFC|NFC) (Wild Card|Divisional|Championship)/.exec(g.note ?? '');
        return m ? { side: m[1]!, round: ['Wild Card', 'Divisional', 'Championship'].indexOf(m[2]!) } : null;
      },
      entrants: (rows) =>
        Object.fromEntries(CONFERENCES.map((c) => [c, rows.filter((r) => r.conf === c && r.seed >= 1 && r.seed <= 7).map((r) => ({ team: r.team, seed: r.seed }))])),
      reseed: true,
    },
    note: 'Seven teams a conference; the 1 seed has the bye. After each round the top seed left plays the lowest.',
  },
  about: {
    why: 'The short version: I wanted one place that answers “when is the game, and where can I watch it?”',
    rant: 'The rant: regional CBS and FOX maps, Thursday on Prime, Christmas on Netflix, Sunday Ticket, blackouts, and every network’s own app.',
    does: 'Follow your teams, say where you live and what you pay for, and every game tells you how you can watch it.',
    sources:
      'Schedules, scores, standings and box scores come from ESPN’s public data; highlights are the NFL’s own videos on YouTube. TV listings are whatever the schedule says, run through hand-written rules about who can see what. Nothing here is official.',
  },
};
