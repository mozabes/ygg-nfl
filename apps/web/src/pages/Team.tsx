import { Grid, Heading, PageHeader, SimpleTable, Stack, Text } from '@mozabes/ygg-ui';
import { useNavigate, useParams } from 'react-router';
import { record, team as findTeam, weekShort, type Game } from '@ygg-nfl/shared';
import { GameCard } from '../components/Games';
import { Logo } from '../components/Logo';
import { FollowButton } from '../components/TeamList';
import { useStandings, useTeamGames } from '../lib/api';
import { shortName, statusText } from '../lib/format';
import { usePrefs } from '../lib/prefs';

/** The regular season with a row for the bye week where there's a gap. */
function withByes(games: Game[]): (Game | { bye: true; week: number })[] {
  const out: (Game | { bye: true; week: number })[] = [];
  let expect = 1;
  for (const g of games) {
    if (g.seasonType === 2) for (; expect < g.week; expect++) out.push({ bye: true, week: expect });
    if (g.seasonType === 2) expect = g.week + 1;
    out.push(g);
  }
  return out;
}

/** The team's own box numbers per game, in the log's column order. */
const STAT_COLS = ['totalYards', 'netPassingYards', 'rushingYards', 'firstDowns', 'thirdDownEff', 'turnovers', 'possessionTime'];

export function Team() {
  const abbr = (useParams().abbr ?? '').toUpperCase();
  const navigate = useNavigate();
  const t = findTeam(abbr);
  const { data, isPending } = useTeamGames(abbr);
  const standings = useStandings().data;
  const { teams } = usePrefs();
  if (!t) return <Text tone="muted">No such team.</Text>;

  const games = (data?.games ?? []).filter((g) => g.seasonType >= 2);
  const stats = data?.stats ?? {};
  const next = games.find((g) => g.state === 'in') ?? games.find((g) => g.state === 'pre');
  const s = standings?.rows.find((r) => r.team === abbr);

  return (
    <Stack gap="3xLarge">
      <Stack direction="row" align="center" gap="xLarge" wrap>
        <Logo abbr={t.abbr} size={112} />
        <PageHeader
          title={`${t.city} ${t.name}`}
          size="4xLarge"
          subtitle={s ? `${record(s)} · ${t.conf} ${t.div} · seed ${s.seed} in the ${t.conf}${s.streak ? ` · ${s.streak}` : ''}` : `${t.conf} ${t.div}`}
          actions={<FollowButton abbr={t.abbr} name={t.name} />}
          style={{ flex: 1 }}
        />
      </Stack>

      {next && (
        <section aria-label="Next game">
          <Heading level={2} size="xLarge" className="section-title">{next.state === 'in' ? 'Live now' : 'Next up'}</Heading>
          <Grid minColumnWidth="22rem">
            <GameCard game={next} mine={teams} big />
          </Grid>
        </section>
      )}

      <section aria-label="Schedule">
        <Heading level={2} size="xLarge" className="section-title">Game log</Heading>
        {isPending ? (
          <Text tone="muted">Loading…</Text>
        ) : (
          <SimpleTable bordered={false} header="rule" verticalAlign="middle" mono className="game-log">
            <thead>
              <tr>
                <th>Week</th>
                <th>Opponent</th>
                <th>Result</th>
                <th data-align="end">Yards</th>
                <th data-align="end">Pass</th>
                <th data-align="end">Rush</th>
                <th data-align="end">1st downs</th>
                <th data-align="end">3rd down</th>
                <th data-align="end">TO</th>
                <th data-align="end">Poss.</th>
              </tr>
            </thead>
            <tbody>
              {withByes(games).map((g) => {
                if ('bye' in g)
                  return (
                    <tr key={`bye-${g.week}`}>
                      <td>Wk {g.week}</td>
                      <td colSpan={2 + STAT_COLS.length}><Text as="span" tone="muted" size="small">Bye</Text></td>
                    </tr>
                  );
                const home = g.home === abbr;
                const opp = home ? g.away : g.home;
                const us = home ? g.homeScore : g.awayScore;
                const them = home ? g.awayScore : g.homeScore;
                const result =
                  g.state === 'pre' || us === null || them === null
                    ? statusText(g)
                    : `${us > them ? 'W' : us < them ? 'L' : 'T'} ${us}–${them}${g.state === 'in' ? ' (live)' : ''}`;
                return (
                  <tr key={g.id} className="clickable" onClick={() => navigate(`/games/${g.id}`)}>
                    <td>{weekShort({ seasonType: g.seasonType as 2 | 3, week: g.week })}</td>
                    <td>
                      <span className="team-name">
                        <Text as="span" tone="muted" size="small">{home ? 'vs' : '@'}</Text>
                        <Logo abbr={opp} size={26} />
                        {shortName(opp)}
                      </span>
                    </td>
                    <td className={result.startsWith('W') ? 'accent' : ''}>{result}</td>
                    {STAT_COLS.map((k) => <td key={k} data-align="end">{stats[g.id]?.[k] ?? ''}</td>)}
                  </tr>
                );
              })}
            </tbody>
          </SimpleTable>
        )}
      </section>
    </Stack>
  );
}
