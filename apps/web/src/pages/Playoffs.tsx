import { Card, Grid, Heading, Link, Row, RowList, Stack, Text } from '@mozabes/ygg-ui';
import { CONFERENCES, picture, record, team, type Standing } from '@ygg-nfl/shared';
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

/** Under the bracket: this season's seeds, Wild Card weekend, who's in the hunt and who's out. */
export function Seeds() {
  const q = usePlayoffs();
  const { teams: mine } = usePrefs();
  const rows = q.data?.standings.rows ?? [];
  if (rows.length === 0) return null;
  return (
    <Stack gap="xLarge">
      <Heading level={2} size="xLarge">
        {(q.data?.games.length ?? 0) > 0 ? 'Final seeds' : `The seeds${q.data?.standings.day ? `, as of ${formatLongDay(q.data.standings.day)}` : ''}`}
      </Heading>
      <Picture rows={rows} mine={mine} />
      <Text size="small" tone="muted">
        Tiebreakers are ESPN’s. Clinch marks: Home field, Bye, Division, In; Out means eliminated. See the <Link href="/standings">standings</Link> for every team.
      </Text>
    </Stack>
  );
}
