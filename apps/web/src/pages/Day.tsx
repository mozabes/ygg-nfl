import { Button, Heading, Link, Text } from '@mozabes/ygg-ui';
// ygg-ui gap: Button with href forwards only aria-label, so it can't carry aria-current; the
// day links are Links styled as buttons (.btn) instead.
import { useParams } from 'react-router';
import { addDays, easternDay, isDay, type Game } from '@ygg-nfl/shared';
import { GameFeature, GameRow } from '../components/Games';
import { useDay } from '../lib/api';
import { dayTitle, formatLongDay, formatShortDay, formatWeekday, zoneName } from '../lib/format';
import { usePrefs } from '../lib/prefs';

/** Yesterday's results or tomorrow's slate, beside the main day. */
function Neighbor({ day, title, games, pending }: { day: string; title: string; games: Game[]; pending: boolean }) {
  return (
    <section className="neighbor">
      <div className="neighbor-head">
        <Heading level={2} className="disp h2">{title}</Heading>
        <Link href={day === easternDay() ? '/' : `/day/${day}`} className="mono muted" style={{ fontSize: 13 }}>
          {formatWeekday(day)} {formatShortDay(day)} →
        </Link>
      </div>
      <div className="rows">
        {games.map((g) => (
          <GameRow key={g.id} game={g} compact />
        ))}
      </div>
      {!pending && games.length === 0 && <Text className="empty">No games.</Text>}
    </section>
  );
}

export function Day() {
  const params = useParams();
  const today = easternDay();
  const day = params.day && isDay(params.day) ? params.day : today;
  const prev = addDays(day, -1);
  const next = addDays(day, 1);
  const main = useDay(day);
  const before = useDay(prev);
  const after = useDay(next);
  const prefs = usePrefs();

  const games = main.data?.games ?? [];
  const mine = games.filter((g) => prefs.teams.includes(g.home) || prefs.teams.includes(g.away));
  const rest = games.filter((g) => !mine.includes(g));
  const isToday = day === today;
  const quiet = !main.isPending && games.length === 0;
  const allQuiet = quiet && before.data?.games.length === 0 && after.data?.games.length === 0;

  return (
    <>
      <div className="daybar">
        <Heading level={1} className={`disp h1 ${quiet ? 'accent' : ''}`}>{quiet ? `No games ${isToday ? 'tonight' : formatLongDay(day)}` : dayTitle(day)}</Heading>
        <nav className="btn-row" aria-label="Days">
          {[prev, day, next].map((d) => (
            <Button key={d} href={d === today ? '/' : `/day/${d}`} className="btn mono" aria-current={d === day ? 'page' : undefined}>
              {formatWeekday(d)} {formatShortDay(d)}
            </Button>
          ))}
        </nav>
      </div>
      <Text className="mono muted lede" style={{ marginTop: 20 }}>
        {main.isPending ? 'Loading…' : quiet ? (isToday ? formatLongDay(day) : 'Off night') : `${games.length} game${games.length === 1 ? '' : 's'}`}
        {mine.length > 0 && ` · ${mine.length} with your teams`} · times in {zoneName()}
      </Text>
      {main.error && <Text className="empty">Couldn’t load games: {String(main.error.message)}</Text>}
      {allQuiet && main.data?.nextDay && (
        <Text className="foot">
          Next games: <Link href={`/day/${main.data.nextDay}`}>{formatLongDay(main.data.nextDay)}</Link>
        </Text>
      )}

      {mine.length > 0 && (
        <section>
          <Heading level={2} className="disp h2">Your teams</Heading>
          <div className="features">
            {mine.map((g) => (
              <GameFeature key={g.id} game={g} mine={prefs.teams} />
            ))}
          </div>
        </section>
      )}

      {rest.length > 0 && (
        <section className={mine.length > 0 ? 'section' : ''}>
          <Heading level={2} className="disp h2">{mine.length > 0 ? 'Around the league' : 'All games'}</Heading>
          <div className="rows">
            {rest.map((g) => (
              <GameRow key={g.id} game={g} />
            ))}
          </div>
        </section>
      )}

      {/* Only tonight gets last night's results and tomorrow's slate; other days stand alone. */}
      {isToday && (
        <div className={`neighbors ${quiet ? '' : 'section thin'}`}>
          <Neighbor day={prev} title="Last night" games={before.data?.games ?? []} pending={before.isPending} />
          <Neighbor day={next} title="Tomorrow" games={after.data?.games ?? []} pending={after.isPending} />
        </div>
      )}

      {games.length > 0 && prefs.teams.length === 0 && (
        <Text className="foot" style={{ marginTop: 40 }}>
          Want your teams on top? Follow them in <Link href="/settings">Settings</Link>.
        </Text>
      )}
    </>
  );
}
