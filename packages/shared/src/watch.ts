import { classify, serviceLabel, type ServiceId } from './broadcasters';
import { teamsInMarket } from './teams';
import type { Broadcast } from './types';

/** What the viewer has told us. Kept in the browser, never on the server. */
export interface WatchPrefs {
  market: string | null;
  services: ServiceId[];
}

export interface WatchOption {
  /** What to show: the broadcaster's name, or "Sunday Ticket". */
  label: string;
  service: ServiceId;
  /** Why it applies: "National", "Local", "Out of market", "If it airs near you". */
  note: string;
}

export interface WatchResult {
  /** watch: you can see it. maybe: depends on what your local station picks, or nothing posted yet. none: not with your services. */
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
  start: string;
  broadcasts: Broadcast[];
}

const etParts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', hourCycle: 'h23' });

/** Sunday, kicking off before 7 PM Eastern: the window where CBS and FOX games are regional. */
export function isSundayAfternoon(start: string): boolean {
  const p = etParts.formatToParts(new Date(start));
  const wd = p.find((x) => x.type === 'weekday')?.value;
  const h = Number(p.find((x) => x.type === 'hour')?.value);
  return wd === 'Sun' && h < 19;
}

/**
 * Resolves how this viewer can watch a game. The rules, simplified from the real ones:
 * - Sunday afternoon CBS/FOX games are regional: in the home or away team's market they're on the
 *   local station; elsewhere they're on Sunday Ticket, and on your local station only if it picks them;
 * - everything else (Thursday, Sunday night, Monday, holidays, streaming exclusives) is national.
 */
export function resolveWatch(game: GameLike, prefs: WatchPrefs): WatchResult {
  const local = teamsInMarket(prefs.market);
  const isLocal = local.includes(game.home) || local.includes(game.away);
  const has = (s: ServiceId) => prefs.services.includes(s);
  const sunday = isSundayAfternoon(game.start);

  const options: WatchOption[] = [];
  const elsewhere: string[] = [];
  let regionalGame = false;

  for (const b of game.broadcasts) {
    const c = classify(b.name);
    const svc = c.services.find(has);
    if (c.regional && sunday) {
      regionalGame = true;
      if (isLocal) {
        if (svc) options.push({ label: b.name, service: svc, note: 'Local' });
        else elsewhere.push(b.name);
      } else if (svc) options.push({ label: b.name, service: svc, note: 'If it airs near you' });
    } else if (svc) options.push({ label: b.name, service: svc, note: 'National' });
    else elsewhere.push(b.name);
  }

  const ticket = has('sunday-ticket') && sunday && !isLocal && (regionalGame || game.broadcasts.length === 0);
  if (ticket) options.unshift({ label: serviceLabel('sunday-ticket').replace('NFL ', ''), service: 'sunday-ticket', note: 'Out of market' });

  if (game.broadcasts.length === 0) {
    return {
      status: ticket ? 'maybe' : 'none',
      options,
      elsewhere,
      note: ticket ? 'Broadcasts aren’t posted yet. Sunday Ticket, if it stays a regional game.' : 'Broadcasts aren’t posted yet.',
    };
  }

  const sure = options.filter((o) => o.note !== 'If it airs near you');
  if (sure.length > 0) {
    const first = sure[0]!;
    const note =
      first.service === 'sunday-ticket'
        ? 'Out of your market, so it’s on Sunday Ticket.'
        : first.note === 'Local'
          ? 'Local to you, on your local station.'
          : 'National broadcast.';
    return { status: 'watch', options, elsewhere, note };
  }
  if (options.length > 0) {
    return { status: 'maybe', options, elsewhere, note: `Regional game: on your ${options[0]!.label} station only if it airs in your area.` };
  }
  return {
    status: 'none',
    options,
    elsewhere,
    note: regionalGame && !isLocal ? 'Regional game outside your market: Sunday Ticket carries it.' : 'Not on any of your services.',
  };
}
