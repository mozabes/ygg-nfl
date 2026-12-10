import { Button, ChevronLeftIcon, ChevronRightIcon, EmptyState, Eyebrow, Grid, Heading, Link, PageHeader, Stack, Tag, Text } from '@mozabes/ygg-ui';
import { useParams } from 'react-router';
import { nextWeek, prevWeek, sameWeek, weekName, weekShort, weekSlug, type WeekRef } from '@ygg-nfl/shared';
import { GameCard } from '../components/Games';
import { Logo } from '../components/Logo';
import { useWeek } from '../lib/api';
import { shortName, slots, weekRange, zoneName } from '../lib/format';
import { usePrefs } from '../lib/prefs';

const href = (w: WeekRef, current: WeekRef) => (sameWeek(w, current) ? '/' : `/week/${weekSlug(w)}`);

export function Week() {
  const { slug } = useParams();
  const q = useWeek(slug ?? 'current');
  const prefs = usePrefs();
  const d = q.data;

  if (q.error) return <EmptyState title="Couldn’t load the week" description={String(q.error.message)} />;
  if (!d) return <Text tone="muted">Loading…</Text>;

  const w: WeekRef = { seasonType: d.seasonType as 2 | 3, week: d.week };
  const current: WeekRef = { seasonType: d.current.seasonType as 2 | 3, week: d.current.week };
  const prev = prevWeek(w);
  const next = nextWeek(w);
  const mine = d.games.filter((g) => prefs.teams.includes(g.home) || prefs.teams.includes(g.away));
  const rest = d.games.filter((g) => !mine.includes(g));
  const live = d.games.filter((g) => g.state === 'in').length;

  return (
    <Stack gap="3xLarge">
      <PageHeader
        eyebrow={<Eyebrow>{d.season} season{sameWeek(w, current) ? ' · this week' : ''}</Eyebrow>}
        title={weekName(w)}
        size="4xLarge"
        subtitle={
          <>
            {weekRange(d.games)} · {d.games.length} game{d.games.length === 1 ? '' : 's'}
            {live > 0 && <> · <span className="accent">{live} live</span></>}
            {mine.length > 0 && ` · ${mine.length} with your teams`} · times in {zoneName()}
          </>
        }
        actions={
          <nav aria-label="Weeks" className="week-nav">
            {prev && <Button href={href(prev, current)} prefix={<ChevronLeftIcon />}>{weekShort(prev)}</Button>}
            {!sameWeek(w, current) && <Button href="/" variant="primary">This week</Button>}
            {next && <Button href={href(next, current)} suffix={<ChevronRightIcon />}>{weekShort(next)}</Button>}
          </nav>
        }
      />

      {d.games.length === 0 && <EmptyState title="No games yet" description="The schedule for this week isn’t out yet." />}

      {mine.length > 0 && (
        <section aria-label="Your teams">
          <Heading level={2} size="xLarge" className="section-title">Your teams</Heading>
          <Grid minColumnWidth="22rem" gap="large">
            {mine.map((g) => <GameCard key={g.id} game={g} mine={prefs.teams} big />)}
          </Grid>
        </section>
      )}

      {slots(rest).map((s) => (
        <section key={s.key} aria-label={s.label}>
          <Stack direction="row" align="center" gap="small" wrap className="section-title">
            <Heading level={2} size="xLarge">{s.label}</Heading>
            {s.primetime && <Tag pill>{s.primetime}</Tag>}
          </Stack>
          <Grid minColumnWidth="17rem" gap="large">
            {s.games.map((g) => <GameCard key={g.id} game={g} mine={prefs.teams} time={false} />)}
          </Grid>
        </section>
      ))}

      {d.byes.length > 0 && (
        <section aria-label="On bye">
          <Heading level={2} size="large" className="section-title">On bye</Heading>
          <Stack direction="row" gap="large" wrap>
            {d.byes.map((t) => (
              <Link key={t} href={`/teams/${t}`} className="team-name">
                <Logo abbr={t} size={28} />
                {shortName(t)}
              </Link>
            ))}
          </Stack>
        </section>
      )}

      {prefs.teams.length === 0 && d.games.length > 0 && (
        <Text tone="muted">
          Want your teams on top? Follow them in <Link href="/settings">Settings</Link>.
        </Text>
      )}
    </Stack>
  );
}
