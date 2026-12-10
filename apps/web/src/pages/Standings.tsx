import { Card, EmptyState, Grid, Heading, Link, PageHeader, SimpleTable, Stack, Tag, Text } from '@mozabes/ygg-ui';
import { CLINCH, CONFERENCES, DIVISIONS, team, type Conference, type Division, type Standing } from '@ygg-nfl/shared';
import { useNavigate } from 'react-router';
import { Logo } from '../components/Logo';
import { useStandings } from '../lib/api';
import { formatLongDay } from '../lib/format';
import { usePrefs } from '../lib/prefs';

export function ClinchTag({ mark }: { mark: string }) {
  if (!mark) return null;
  return (
    <Tag pill variant={mark === 'e' ? 'neutral' : 'success'} title={CLINCH[mark]}>
      {mark === 'e' ? 'Out' : mark === '*' ? 'Home field' : mark === 'z' ? 'Bye' : mark === 'y' ? 'Division' : 'In'}
    </Tag>
  );
}

function DivisionTable({ conf, div, rows, mine }: { conf: Conference; div: Division; rows: Standing[]; mine: string[] }) {
  const list = rows
    .filter((r) => team(r.team)?.conf === conf && team(r.team)?.div === div)
    .sort((a, b) => Number(b.pct) - Number(a.pct) || a.seed - b.seed);
  const ties = list.some((r) => r.ties > 0);
  const navigate = useNavigate();
  return (
    <Card header={`${conf} ${div}`} className="standings-card">
      <SimpleTable bordered={false} header="rule" verticalAlign="middle" mono density="compact">
        <thead>
          <tr>
            <th>Team</th>
            <th data-align="end">W</th>
            <th data-align="end">L</th>
            {ties && <th data-align="end">T</th>}
            <th data-align="end">Pct</th>
            <th data-align="end">Div</th>
            <th data-align="end">PF</th>
            <th data-align="end">PA</th>
            <th data-align="end">Strk</th>
          </tr>
        </thead>
        <tbody>
          {list.map((r) => (
            // The whole row opens the team; the name stays a real link for keyboards and screen readers.
            <tr key={r.team} className={`clickable ${mine.includes(r.team) ? 'mine' : ''}`} onClick={() => navigate(`/teams/${r.team}`)}>
              <td>
                <Stack direction="row" align="center" gap="xSmall">
                  <Link href={`/teams/${r.team}`} className="team-name">
                    <Logo abbr={r.team} size={26} />
                    {team(r.team)?.name}
                  </Link>
                  <ClinchTag mark={r.clincher} />
                </Stack>
              </td>
              <td data-align="end">{r.wins}</td>
              <td data-align="end">{r.losses}</td>
              {ties && <td data-align="end">{r.ties}</td>}
              <td data-align="end">{r.pct}</td>
              <td data-align="end">{r.divRecord}</td>
              <td data-align="end">{r.pointsFor}</td>
              <td data-align="end">{r.pointsAgainst}</td>
              <td data-align="end">{r.streak}</td>
            </tr>
          ))}
        </tbody>
      </SimpleTable>
    </Card>
  );
}

export function Standings() {
  const q = useStandings();
  const { teams: mine } = usePrefs();
  const rows = q.data?.rows ?? [];
  return (
    <Stack gap="3xLarge">
      <PageHeader title="Standings" size="4xLarge" subtitle={q.data?.day ? `As of ${formatLongDay(q.data.day)}` : undefined} />
      {q.isPending && <Text tone="muted">Loading…</Text>}
      {!q.isPending && rows.length === 0 && <EmptyState title="No standings yet" description="They appear after the first sync." />}
      {rows.length > 0 &&
        CONFERENCES.map((c) => (
          <section key={c} aria-label={c}>
            <Heading level={2} size="3xLarge" className="section-title">{c}</Heading>
            <Grid minColumnWidth="30rem" gap="large">
              {DIVISIONS.map((d) => <DivisionTable key={d} conf={c} div={d} rows={rows} mine={mine} />)}
            </Grid>
          </section>
        ))}
    </Stack>
  );
}
