/**
 * The only file that knows about the data source: ESPN's public site JSON. It is unofficial, has
 * no SLA and can change shape, so everything is parsed defensively here and nowhere else. To
 * switch sources, write another file that returns the same shapes.
 */
import { easternDay, teamByEspnId, type Broadcast, type BroadcastScope, type Game, type GameState, type PlayerLine, type Standing, type TeamBox, type WeekRef } from '@ygg-nfl/shared';

const BASE = 'https://site.api.espn.com/apis';
const HEADERS = { 'User-Agent': 'ygg-nfl/0.1 (personal schedule site)', Accept: 'application/json' };

/* eslint-disable @typescript-eslint/no-explicit-any -- untyped upstream JSON, narrowed below */
type Json = any;

async function get(path: string): Promise<Json> {
  const res = await fetch(`${BASE}${path}`, { headers: HEADERS, signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`ESPN ${res.status} for ${path}`);
  return res.json();
}

const num = (v: unknown): number | null => {
  const n = Number(v);
  return v === undefined || v === null || v === '' || Number.isNaN(n) ? null : n;
};

function broadcasts(comp: Json): Broadcast[] {
  const geo: Json[] = comp.geoBroadcasts ?? [];
  if (geo.length > 0) {
    return geo
      .map((g): Broadcast | null => {
        const scope = String(g.market?.type ?? '').toLowerCase() as BroadcastScope;
        const name = String(g.media?.shortName ?? '').trim();
        if (!name || !['national', 'home', 'away'].includes(scope)) return null;
        return { scope, name, kind: String(g.type?.shortName).toLowerCase() === 'streaming' ? 'streaming' : 'tv' };
      })
      .filter((b): b is Broadcast => b !== null);
  }
  return ((comp.broadcasts ?? []) as Json[]).flatMap((b) =>
    ((b.names ?? []) as string[]).map((name): Broadcast => ({ scope: b.market as BroadcastScope, name, kind: 'tv' })),
  ).filter((b) => ['national', 'home', 'away'].includes(b.scope));
}

function toGame(ev: Json): Game | null {
  const comp = ev.competitions?.[0];
  if (!comp) return null;
  const side = (ha: 'home' | 'away') => comp.competitors?.find((c: Json) => c.homeAway === ha);
  const h = side('home');
  const a = side('away');
  const home = teamByEspnId(String(h?.team?.id));
  const away = teamByEspnId(String(a?.team?.id));
  // The Pro Bowl (AFC vs NFC) has no team mapping: skip it.
  if (!home || !away) return null;
  const state = (ev.status?.type?.state ?? 'pre') as GameState;
  const lines = (c: Json) => ((c?.linescores ?? []) as Json[]).map((l) => num(l.value ?? l.displayValue) ?? 0);
  const record = (c: Json) => ((c?.records ?? []) as Json[]).find((r) => r.type === 'total')?.summary ?? null;
  const start = new Date(ev.date).toISOString();
  return {
    id: String(ev.id),
    season: Number(ev.season?.year),
    seasonType: Number(ev.season?.type ?? 2),
    week: Number(ev.week?.number ?? 0),
    start,
    day: easternDay(start),
    home: home.abbr,
    away: away.abbr,
    homeScore: state === 'pre' ? null : num(h?.score),
    awayScore: state === 'pre' ? null : num(a?.score),
    state,
    detail: String(ev.status?.type?.shortDetail ?? ev.status?.type?.description ?? ''),
    homeLines: lines(h),
    awayLines: lines(a),
    homeRecord: record(h),
    awayRecord: record(a),
    venue: comp.venue?.fullName ?? null,
    broadcasts: broadcasts(comp),
    highlight: null,
  };
}

export interface WeekBoard {
  games: Game[];
  byes: string[];
  /** ESPN's idea of the current season, type and week (only meaningful without a week given). */
  current: { season: number; seasonType: number; week: number };
}

/** Every game in one week of a season, and the teams on bye. One request. */
/** With no week, ESPN's current one (pass season 0). */
export async function scoreboard(season: number, w?: WeekRef): Promise<WeekBoard> {
  const q = w && season ? `?seasontype=${w.seasonType}&week=${w.week}&dates=${season}` : '';
  const data = await get(`/site/v2/sports/football/nfl/scoreboard${q}`);
  const games = ((data.events ?? []) as Json[]).map(toGame).filter((g): g is Game => g !== null);
  // The scoreboard's own week stamp is reliable when an event lacks one.
  for (const g of games) if (!g.week) g.week = Number(data.week?.number ?? w?.week ?? 0);
  const byes = ((data.week?.teamsOnBye ?? []) as Json[]).map((t) => teamByEspnId(String(t.id))?.abbr).filter((x): x is string => !!x);
  return {
    games,
    byes,
    current: { season: Number(data.season?.year), seasonType: Number(data.season?.type), week: Number(data.week?.number) },
  };
}

function playerLines(group: Json): { labels: string[]; players: PlayerLine[]; totals: string[] } {
  const g = (group?.statistics ?? [])[0] ?? {};
  const players = ((g.athletes ?? []) as Json[]).map(
    (a): PlayerLine => ({
      id: String(a.athlete?.id ?? ''),
      name: String(a.athlete?.displayName ?? ''),
      short: String(a.athlete?.shortName ?? a.athlete?.displayName ?? ''),
      jersey: String(a.athlete?.jersey ?? ''),
      pos: String(a.athlete?.position?.abbreviation ?? ''),
      starter: Boolean(a.starter),
      dnp: Boolean(a.didNotPlay) || ((a.stats ?? []) as unknown[]).length === 0,
      reason: a.reason ? String(a.reason) : null,
      stats: ((a.stats ?? []) as unknown[]).map(String),
    }),
  );
  return { labels: ((g.labels ?? []) as unknown[]).map(String), players, totals: ((g.totals ?? []) as unknown[]).map(String) };
}

/** Team totals and every player's line for a game (final or in progress). */
export async function teamBox(gameId: string): Promise<TeamBox[]> {
  const data = await get(`/site/v2/sports/football/nfl/summary?event=${encodeURIComponent(gameId)}`);
  const groups = (data.boxscore?.players ?? []) as Json[];
  return ((data.boxscore?.teams ?? []) as Json[])
    .map((t): TeamBox | null => {
      const team = teamByEspnId(String(t.team?.id));
      if (!team) return null;
      const stats: Record<string, string> = {};
      for (const s of (t.statistics ?? []) as Json[]) if (s.name) stats[s.name] = String(s.displayValue ?? '');
      const group = groups.find((p) => String(p.team?.id) === team.espnId);
      return { team: team.abbr, stats, ...playerLines(group) };
    })
    .filter((b): b is TeamBox => b !== null);
}

/** Current standings, both conferences, seeded the way ESPN seeds them (tiebreakers included). */
export async function standings(): Promise<Standing[]> {
  const data = await get('/v2/sports/football/nfl/standings');
  const rows: Standing[] = [];
  for (const conf of (data.children ?? []) as Json[]) {
    const c = String(conf.abbreviation ?? conf.name).includes('NFC') || String(conf.name).startsWith('National') ? 'NFC' : 'AFC';
    for (const e of (conf.standings?.entries ?? []) as Json[]) {
      const team = teamByEspnId(String(e.team?.id));
      if (!team) continue;
      const stat = (name: string) => ((e.stats ?? []) as Json[]).find((s) => s.name === name);
      const shown = (name: string) => String(stat(name)?.displayValue ?? stat(name)?.summary ?? '');
      rows.push({
        team: team.abbr,
        conf: c,
        seed: num(stat('playoffSeed')?.value) ?? 0,
        wins: num(stat('wins')?.value) ?? 0,
        losses: num(stat('losses')?.value) ?? 0,
        ties: num(stat('ties')?.value) ?? 0,
        pct: shown('winPercent'),
        pointsFor: num(stat('pointsFor')?.value) ?? 0,
        pointsAgainst: num(stat('pointsAgainst')?.value) ?? 0,
        streak: shown('streak'),
        home: shown('Home'),
        road: shown('Road'),
        divRecord: shown('vs. Div.') || shown('divisionRecord'),
        confRecord: shown('vs. Conf.'),
        clincher: shown('clincher'),
      });
    }
  }
  return rows;
}
