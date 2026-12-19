import { Card, Stack, Tag, Text } from '@mozabes/ygg-ui';
import { venueName } from '@mozabes/ygg-sports';
import { OddsInline } from '@mozabes/ygg-sports/ui';
import type { Game } from '@ygg-nfl/shared';
import { shortName, statusText, winner } from '../lib/format';
import { Logo } from './Logo';
import { WatchBlock, WatchInline } from './Watch';

function Status({ g, time }: { g: Game; time: boolean }) {
  if (g.state === 'in') return <Tag variant="warning" pill>Live · {g.detail}</Tag>;
  if (g.state === 'post') return <Tag variant="neutral" pill>{g.detail || 'Final'}</Tag>;
  if (!time) return null;
  return <Text as="span" size="small" tone="muted" className="mono">{statusText(g)}</Text>;
}

function TeamLine({ g, side, big, mine }: { g: Game; side: 'home' | 'away'; big: boolean; mine: string[] }) {
  const abbr = g[side];
  const score = side === 'home' ? g.homeScore : g.awayScore;
  const rec = side === 'home' ? g.homeRecord : g.awayRecord;
  const win = winner(g);
  const dim = win !== null && win !== abbr;
  return (
    <div className={`team-line ${dim ? 'dim' : ''}`}>
      <Logo abbr={abbr} size={big ? 48 : 36} />
      <span className="team-line-name">
        <Text as="span" display size={big ? 'xLarge' : 'large'}>{shortName(abbr)}</Text>
        {mine.includes(abbr) && <span className="mine-dot" role="img" aria-label="following" />}
        {rec && <Text as="span" size="small" tone="muted" className="mono">{rec}</Text>}
      </span>
      <Text as="span" display size={big ? '3xLarge' : '2xLarge'} className="team-line-score">{score ?? ''}</Text>
    </div>
  );
}

/** A game as a card: status, both teams with scores, and how to watch. `big` for your teams. */
/** `time={false}` when a heading above already gives the kickoff. */
export function GameCard({ game: g, mine, big = false, time = true }: { game: Game; mine: string[]; big?: boolean; time?: boolean }) {
  return (
    <Card href={`/games/${g.id}`} interactive className={`game-card ${big ? 'big' : ''} ${g.state === 'in' ? 'live' : ''}`} gap="medium">
      {(time || g.state !== 'pre' || big) && (
        <Stack direction="row" justify="between" align="center" gap="small" wrap>
          <Status g={g} time={time} />
          {g.venue && big && <Text as="span" size="small" tone="muted">{venueName(g)}</Text>}
        </Stack>
      )}
      <Stack gap="small">
        <TeamLine g={g} side="away" big={big} mine={mine} />
        <TeamLine g={g} side="home" big={big} mine={mine} />
      </Stack>
      <OddsInline game={g} />
      {big ? <WatchBlock game={g} /> : <WatchInline game={g} />}
    </Card>
  );
}
