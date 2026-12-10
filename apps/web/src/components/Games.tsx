import { Card, Link, Text } from '@mozabes/ygg-ui';
import type { Game } from '@ygg-nfl/shared';
import { shortName, statusText, winner } from '../lib/format';
import { Logo } from './Logo';
import { WatchBlock, WatchInline } from './Watch';

const scoreOf = (g: Game, side: 'home' | 'away') => (side === 'home' ? g.homeScore : g.awayScore);

export function GameFeature({ game: g, mine }: { game: Game; mine: string[] }) {
  const win = winner(g);
  const line = (side: 'home' | 'away') => {
    const abbr = side === 'home' ? g.home : g.away;
    const rec = side === 'home' ? g.homeRecord : g.awayRecord;
    const score = scoreOf(g, side);
    const dim = win !== null && win !== abbr;
    return (
      <>
        <Logo abbr={abbr} size={56} />
        <Text as="span" size="inherit" className={`disp with-dot ${dim ? 'loser' : ''}`}>
          <span>
            {side === 'home' && <span className="loser">@ </span>}
            {abbr}
          </span>
          {mine.includes(abbr) && <span className="mine-dot" role="img" aria-label="following" />}
        </Text>
        <Text as="span" size="inherit" className={`mono ${score === null ? 'muted' : `disp score ${dim ? 'loser' : ''}`}`}>{score ?? rec ?? ''}</Text>
      </>
    );
  };
  return (
    <Card href={`/games/${g.id}`} variant="ghost" padded={false} gap="large" className="feature">
      <div className="feature-status mono">
        <span className={g.state === 'in' ? 'accent' : ''}>{statusText(g)}</span>
        <span className="muted">{shortName(mine.includes(g.away) ? g.away : g.home)}</span>
      </div>
      <div className="feature-teams">
        {line('away')}
        {line('home')}
      </div>
      <WatchBlock game={g} />
    </Card>
  );
}

export function GameRow({ game: g, label, compact = false }: { game: Game; label?: string; compact?: boolean }) {
  const win = winner(g);
  const team = (abbr: string, score: number | null) => (
    <span className={`row-team ${win && win !== abbr ? 'loser' : ''}`}>
      <Logo abbr={abbr} size={40} />
      {abbr}
      {score !== null && <span className="mono"> {score}</span>}
    </span>
  );
  return (
    <Link href={`/games/${g.id}`} className={`row ${compact ? 'compact' : ''}`}>
      <span className={`mono ${g.state === 'in' ? 'accent' : 'muted'}`}>{label ?? statusText(g)}</span>
      <span className="row-match">
        {team(g.away, g.awayScore)} <span className="muted">at</span> {team(g.home, g.homeScore)}
      </span>
      <span className="row-watch">
        <WatchInline game={g} />
      </span>
      {!compact && <span className={`row-end ${g.highlight ? 'accent' : 'muted'}`}>{g.state === 'post' ? (g.highlight ? '▶ Highlights' : 'Box') : ''}</span>}
    </Link>
  );
}
