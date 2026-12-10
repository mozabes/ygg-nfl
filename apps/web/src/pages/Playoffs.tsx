import { Card, EmptyState, Grid, Heading, Link, PageHeader, Row, RowList, Stack, Text } from '@mozabes/ygg-ui';
import { CONFERENCES, PLAYOFF_ROUNDS, picture, record, team, weekName, type Game, type Standing } from '@ygg-nfl/shared';
import { GameCard } from '../components/Games';
import { Logo } from '../components/Logo';
import { usePlayoffs } from '../lib/api';
import { formatLongDay } from '../lib/format';
import { usePrefs } from '../lib/prefs';
import { ClinchTag } from './Standings';

function SeedRow({ s, mine }: { s: Standing; mine: string[] }) {
  return (
    <Row
      as="li"
      padded={false}
      href={`/teams/${s.team}`}
      startWidth="2.25rem"
      start={<Text as="span" display size="2xLarge" className={s.seed === 1 ? 'accent' : 'muted'}>{s.seed}</Text>}
      end={<ClinchTag mark={s.clincher} />}
      className={mine.includes(s.team) ? 'mine' : ''}
    >
      <span className="team-name">
        <Logo abbr={s.team} size={30} />
        <span>
          {team(s.team)?.city} {team(s.team)?.name}
          <Text as="span" size="small" tone="muted" className="mono"> {record(s)}</Text>
        </span>
      </span>
    </Row>
  );
}

function Matchup({ hi, lo }: { hi: Standing; lo: Standing }) {
  return (
    <div className="matchup">
      <span className="team-name"><Text as="span" tone="muted" className="mono">{lo.seed}</Text><Logo abbr={lo.team} size={26} />{team(lo.team)?.name}</span>
      <Text as="span" size="small" tone="muted">at</Text>
      <span className="team-name"><Text as="span" tone="muted" className="mono">{hi.seed}</Text><Logo abbr={hi.team} size={26} />{team(hi.team)?.name}</span>
    </div>
  );
}

/** Before January: who's in if the season ended today. */
function Picture({ rows, mine }: { rows: Standing[]; mine: string[] }) {
  return (
    <Grid minColumnWidth="26rem" gap="xLarge">
      {CONFERENCES.map((c) => {
        const p = picture(rows, c);
        const bye = p.seeds[0];
        return (
          <Stack key={c} gap="large">
            <Heading level={2} size="3xLarge">{c}</Heading>
            <Card header="If the season ended today">
              <RowList>{p.seeds.map((s) => <SeedRow key={s.team} s={s} mine={mine} />)}</RowList>
            </Card>
            <Card header="Wild Card weekend">
              <Stack gap="small">
                {bye && (
                  <Text size="small" tone="muted">
                    {team(bye.team)?.name} rest with the bye.
                  </Text>
                )}
                {p.wildCard.map(([hi, lo]) => <Matchup key={hi.team} hi={hi} lo={lo} />)}
              </Stack>
            </Card>
            {p.hunt.length > 0 && (
              <Card header="In the hunt">
                <RowList>{p.hunt.map((s) => <SeedRow key={s.team} s={s} mine={mine} />)}</RowList>
              </Card>
            )}
            {p.eliminated.length > 0 && (
              <Text size="small" tone="muted">
                Eliminated: {p.eliminated.map((s) => team(s.team)?.name).join(', ')}.
              </Text>
            )}
          </Stack>
        );
      })}
    </Grid>
  );
}

/** From January: the real bracket, round by round. */
function Bracket({ games, mine }: { games: Game[]; mine: string[] }) {
  return (
    <Stack gap="2xLarge">
      {PLAYOFF_ROUNDS.map((r) => {
        const list = games.filter((g) => g.week === r);
        if (list.length === 0) return null;
        return (
          <section key={r} aria-label={weekName({ seasonType: 3, week: r })}>
            <Heading level={2} size="xLarge" className="section-title">{weekName({ seasonType: 3, week: r })}</Heading>
            <Grid minColumnWidth="17rem" gap="large">
              {list.map((g) => <GameCard key={g.id} game={g} mine={mine} />)}
            </Grid>
          </section>
        );
      })}
    </Stack>
  );
}

export function Playoffs() {
  const q = usePlayoffs();
  const { teams: mine } = usePrefs();
  const rows = q.data?.standings.rows ?? [];
  const games = q.data?.games ?? [];
  const started = games.length > 0;
  return (
    <Stack gap="3xLarge">
      <PageHeader
        title="Playoffs"
        size="4xLarge"
        subtitle={
          started
            ? `${q.data?.season} postseason`
            : `Seven teams a conference: four division winners and three wild cards. Seeds from ESPN${q.data?.standings.day ? `, as of ${formatLongDay(q.data.standings.day)}` : ''}.`
        }
      />
      {q.isPending && <Text tone="muted">Loading…</Text>}
      {started && <Bracket games={games} mine={mine} />}
      {rows.length > 0 && (
        <>
          {started && <Heading level={2} size="xLarge">Final seeds</Heading>}
          <Picture rows={rows} mine={mine} />
        </>
      )}
      {!q.isPending && rows.length === 0 && <EmptyState title="Nothing to show yet" description="Standings appear after the first sync." />}
      <Text size="small" tone="muted">
        Tiebreakers are ESPN’s. Clinch marks: Home field, Bye, Division, In; Out means eliminated. See the <Link href="/standings">standings</Link> for every team.
      </Text>
    </Stack>
  );
}
