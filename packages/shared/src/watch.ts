import { classify, serviceLabel, type ServiceId } from './broadcasters';
import { teamsInMarket } from './teams';
import type { Broadcast } from './types';

/** What the viewer has told us. Kept in the browser, never on the server. */
export interface WatchPrefs {
  market: string | null;
  services: ServiceId[];
}

export interface WatchOption {
  /** What to show: the broadcaster's name, or "League Pass". */
  label: string;
  service: ServiceId;
  /** Why it applies: "National", "Local", "Out of market". */
  note: string;
}

export interface WatchResult {
  /** watch: you can see it. maybe: nothing posted yet, but League Pass probably works. none: not with your services. */
  status: 'watch' | 'maybe' | 'none';
  options: WatchOption[];
  /** Broadcasts that apply to you but need a service you don't have. */
  elsewhere: string[];
  /** One plain sentence for the card. */
  note: string;
}

interface GameLike {
  home: string;
  away: string;
  broadcasts: Broadcast[];
}

/**
 * Resolves how this viewer can watch a game. The rules, simplified from the real ones:
 * - national broadcasts apply everywhere; the ESPN/ABC/NBC/Peacock/Prime ones black the game out on League Pass;
 * - a home or away broadcast applies only inside that team's market;
 * - League Pass carries every game that is neither national-exclusive nor local to you.
 */
export function resolveWatch(game: GameLike, prefs: WatchPrefs): WatchResult {
  const local = teamsInMarket(prefs.market);
  const inHome = local.includes(game.home);
  const inAway = local.includes(game.away);
  const has = (s: ServiceId) => prefs.services.includes(s);

  const options: WatchOption[] = [];
  const elsewhere: string[] = [];
  let exclusive = false;

  const applies = game.broadcasts.filter(
    (b) => b.scope === 'national' || (b.scope === 'home' && inHome) || (b.scope === 'away' && inAway),
  );
  for (const b of applies) {
    const c = classify(b.name);
    if (b.scope === 'national' && c.exclusive) exclusive = true;
    const svc = c.services.find(has);
    if (svc) options.push({ label: b.name, service: svc, note: b.scope === 'national' ? 'National' : 'Local' });
    else elsewhere.push(b.name);
  }

  const leaguePassOk = has('league-pass') && !exclusive && !inHome && !inAway;
  if (leaguePassOk) options.push({ label: serviceLabel('league-pass').replace('NBA ', ''), service: 'league-pass', note: 'Out of market' });

  if (game.broadcasts.length === 0) {
    return {
      status: leaguePassOk ? 'maybe' : 'none',
      options,
      elsewhere,
      note: leaguePassOk
        ? 'Broadcasts aren’t posted yet. League Pass, unless it turns out to be national.'
        : 'Broadcasts aren’t posted yet.',
    };
  }

  if (options.length > 0) {
    const first = options[0]!;
    const note =
      first.service === 'league-pass'
        ? 'Out of your market, so it’s on League Pass.'
        : first.note === 'Local'
          ? 'Local to you, so it’s blacked out on League Pass.'
          : 'National broadcast.';
    return { status: 'watch', options, elsewhere, note };
  }

  let note = 'Not on any of your services.';
  if (exclusive) note = `National exclusive on ${applies.filter((b) => b.scope === 'national').map((b) => b.name).join(' / ')}.`;
  else if (inHome || inAway) note = 'Local to you, so it’s blacked out on League Pass.';
  return { status: 'none', options, elsewhere, note };
}
