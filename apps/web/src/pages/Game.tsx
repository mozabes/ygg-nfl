import { AspectRatio, Button, Card, EmptyState, Eyebrow, Heading, Link, PlayIcon, SimpleTable, Stack, Tag, Text } from '@mozabes/ygg-ui';
import { venueName } from '@mozabes/ygg-sports';
import { OddsTable, oddsTitle, useOdds } from '@mozabes/ygg-sports/ui';
import { useParams } from 'react-router';
import { BOX_STATS, weekName, weekSlug, type GameDetail } from '@ygg-nfl/shared';
import { Logo } from '../components/Logo';
import { WatchBlock } from '../components/Watch';
import { useGame } from '../lib/api';
import { longDate, shortName, statusText, teamName, winner } from '../lib/format';

function Scoreboard({ g }: { g: GameDetail }) {
  const win = winner(g);
  const side = (abbr: string, score: number | null, rec: string | null) => (
    <Link href={`/teams/${abbr}`} className={`scoreboard-team team-name ${win && win !== abbr ? 'muted' : ''}`}>
      <Logo abbr={abbr} size={88} />
      <Text as="span" display size="2xLarge">{shortName(abbr)}</Text>
      {rec && <Text as="span" size="small" tone="muted" className="mono">{rec}</Text>}
      <Text as="span" display size="4xLarge">{score ?? ''}</Text>
    </Link>
  );
  return (
    <Card>
      <div className="scoreboard">
        {side(g.away, g.awayScore, g.awayRecord)}
        <div className="scoreboard-mid">
          {g.state === 'in' && <Tag variant="warning" pill>Live</Tag>}
          <Text as="span" display size="xLarge">{statusText(g)}</Text>
          <Text as="span" size="small" tone="muted">at</Text>
        </div>
        {side(g.home, g.homeScore, g.homeRecord)}
      </div>
    </Card>
  );
}

function LineScore({ g }: { g: GameDetail }) {
  const n = Math.max(4, g.homeLines.length, g.awayLines.length);
  if (g.homeLines.length === 0) return null;
  const label = (i: number) => (i < 4 ? String(i + 1) : 'OT');
  const row = (abbr: string, lines: number[], total: number | null) => (
    <tr>
      <td><span className="team-name"><Logo abbr={abbr} size={24} />{abbr}</span></td>
      {Array.from({ length: n }, (_, i) => <td key={i} data-align="end">{lines[i] ?? '–'}</td>)}
      <td data-align="end"><strong>{total ?? ''}</strong></td>
    </tr>
  );
  return (
    <SimpleTable bordered={false} header="rule" verticalAlign="middle" mono className="linescore">
      <thead>
        <tr>
          <th>Team</th>
          {Array.from({ length: n }, (_, i) => <th key={i} data-align="end">{label(i)}</th>)}
          <th data-align="end">T</th>
        </tr>
      </thead>
      <tbody>
        {row(g.away, g.awayLines, g.awayScore)}
        {row(g.home, g.homeLines, g.homeScore)}
      </tbody>
    </SimpleTable>
  );
}

function TeamStats({ g }: { g: GameDetail }) {
  const away = g.box.find((b) => b.team === g.away);
  const home = g.box.find((b) => b.team === g.home);
  if (!away || !home) return null;
  const n = (v: string | undefined) => Number.parseFloat(String(v ?? '').replace(/[^\d.]/g, ''));
  // Higher is better except turnovers, penalties and sacks taken.
  const lower = new Set(['turnovers', 'totalPenaltiesYards', 'sacksYardsLost']);
  return (
    <SimpleTable bordered={false} header="rule" verticalAlign="middle" mono className="compare">
      <thead>
        <tr>
          <th><span className="team-name">{g.away}<Logo abbr={g.away} size={24} /></span></th>
          <th />
          <th data-align="end"><span className="team-name"><Logo abbr={g.home} size={24} />{g.home}</span></th>
        </tr>
      </thead>
      <tbody>
        {BOX_STATS.map(({ key, label }) => {
          const a = away.stats[key];
          const h = home.stats[key];
          if (a === undefined && h === undefined) return null;
          const better = lower.has(key) ? (n(a) < n(h) ? 'a' : n(h) < n(a) ? 'h' : '') : n(a) > n(h) ? 'a' : n(h) > n(a) ? 'h' : '';
          return (
            <tr key={key}>
              <td className={better === 'a' ? 'lead' : ''}>{a ?? '–'}</td>
              <td>{label}</td>
              <td className={better === 'h' ? 'lead' : ''}>{h ?? '–'}</td>
            </tr>
          );
        })}
      </tbody>
    </SimpleTable>
  );
}

function OddsSection({ g }: { g: GameDetail }) {
  const odds = useOdds(g);
  if (!odds) return null;
  return (
    <section aria-label={oddsTitle(g)}>
      <Heading level={2} size="xLarge" className="section-title">{oddsTitle(g)}</Heading>
      <OddsTable game={g} odds={odds} />
    </section>
  );
}

export function Game() {
  const { id = '' } = useParams();
  const q = useGame(id);
  const g = q.data;
  if (q.error) return <EmptyState title="Game not found" description={String(q.error.message)} />;
  if (!g) return <Text tone="muted">Loading…</Text>;
  const w = { seasonType: g.seasonType as 2 | 3, week: g.week };
  const video = g.highlights[0];
  return (
    <Stack gap="2xLarge">
      <Stack gap="xSmall">
        <Eyebrow>
          {/* One span, so a long line wraps as text. */}
          <span>
            <Link href={`/week/${weekSlug(w)}`}>{weekName(w)}</Link>
            {' · '}
            {/* No day pages in the NFL: the date opens its week too. */}
            <Link href={`/week/${weekSlug(w)}`}>{longDate(g.start)}</Link>
            {g.venue && ` · ${venueName(g)}`}
          </span>
        </Eyebrow>
        <Heading level={1} size="3xLarge">{teamName(g.away)} at {teamName(g.home)}</Heading>
      </Stack>
      <Scoreboard g={g} />
      {g.state !== 'post' && <WatchBlock game={g} />}
      <LineScore g={g} />
      <OddsSection g={g} />

      {video && (
        <section aria-label="Highlights">
          <Heading level={2} size="xLarge" className="section-title">Highlights</Heading>
          {/* The NFL blocks embedding its videos, so the thumbnail opens YouTube. */}
          <Stack align="center" gap="small">
            <Card href={`https://www.youtube.com/watch?v=${video.videoId}`} padded={false} className="video-card" aria-label={`Watch on YouTube: ${video.title}`}>
              <AspectRatio>
                <img src={`https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`} alt="" loading="lazy" />
              </AspectRatio>
              <div className="video-play">
                <PlayIcon aria-hidden="true" />
                <Text as="span" weight="semibold" className="video-quip">
                  Roger Goodell sniffs his own farts and won’t let you play this here. Clicking will take you to YouTube.
                </Text>
              </div>
            </Card>
            <Text size="small" tone="muted" align="center">{video.title}</Text>
          </Stack>
          {g.highlights.length > 1 && (
            <div className="btn-row center" style={{ marginTop: 20 }}>
              {g.highlights.slice(1).map((h) => (
                <Button key={h.videoId} href={`https://www.youtube.com/watch?v=${h.videoId}`} target="_blank">
                  {h.kind === 'extended' ? 'Full game replay' : 'Highlights'} on YouTube
                </Button>
              ))}
            </div>
          )}
        </section>
      )}

      {g.box.length === 2 && (
        <section aria-label="Team stats">
          <Heading level={2} size="xLarge" className="section-title">Team stats</Heading>
          <TeamStats g={g} />
        </section>
      )}
    </Stack>
  );
}
