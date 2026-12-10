/**
 * HAND-MAINTAINED. Maps broadcaster names, as the schedule source spells them, to the services
 * that carry them. When a new name shows up as "unknown" on a game page, add a rule here.
 * Rules are tried in order; the first match wins. Rights change: check the list each summer.
 */

export type ServiceId = 'sunday-ticket' | 'antenna' | 'tv' | 'paramount' | 'peacock' | 'espn' | 'prime' | 'netflix' | 'fox-one' | 'nfl-plus' | 'youtube';

export interface Service {
  id: ServiceId;
  label: string;
  help: string;
}

export const SERVICES: readonly Service[] = [
  { id: 'sunday-ticket', label: 'NFL Sunday Ticket', help: 'Every out-of-market Sunday afternoon game.' },
  { id: 'antenna', label: 'Antenna', help: 'Free local CBS, FOX, NBC and ABC stations.' },
  { id: 'tv', label: 'Cable or live TV', help: 'A TV provider: the local networks plus ESPN and NFL Network.' },
  { id: 'paramount', label: 'Paramount+', help: 'Your local CBS games.' },
  { id: 'fox-one', label: 'Fox One', help: 'Your local FOX games.' },
  { id: 'peacock', label: 'Peacock', help: 'NBC’s Sunday Night Football and exclusives.' },
  { id: 'espn', label: 'ESPN', help: 'Monday Night Football on ESPN and ABC.' },
  { id: 'prime', label: 'Prime Video', help: 'Thursday Night Football.' },
  { id: 'netflix', label: 'Netflix', help: 'Christmas Day games.' },
  { id: 'nfl-plus', label: 'NFL+', help: 'Local and primetime games, on a phone or tablet.' },
  { id: 'youtube', label: 'YouTube', help: 'The occasional free game.' },
];

export const serviceLabel = (id: ServiceId): string => SERVICES.find((s) => s.id === id)?.label ?? id;

export interface BroadcasterRule {
  match: RegExp;
  /** Any one of these services gets you the broadcast. */
  services: ServiceId[];
  /** CBS and FOX: on Sunday afternoons the game airs only in some regions. */
  regional?: boolean;
}

export const BROADCASTER_RULES: readonly BroadcasterRule[] = [
  { match: /^CBS$/i, services: ['antenna', 'tv', 'paramount', 'nfl-plus'], regional: true },
  { match: /^FOX$/i, services: ['antenna', 'tv', 'fox-one', 'nfl-plus'], regional: true },
  { match: /^NBC$/i, services: ['antenna', 'tv', 'peacock', 'nfl-plus'] },
  { match: /Peacock/i, services: ['peacock'] },
  { match: /^ABC$/i, services: ['antenna', 'tv', 'espn', 'nfl-plus'] },
  { match: /^ESPN\s?2?$|^ESPN Deportes$|ESPN\+|ESPN Unlimited/i, services: ['tv', 'espn', 'nfl-plus'] },
  { match: /Prime Video|Amazon/i, services: ['prime', 'nfl-plus'] },
  { match: /Netflix/i, services: ['netflix'] },
  { match: /^NFL Network|^NFL Net$|^NFLN$/i, services: ['tv', 'nfl-plus'] },
  { match: /^NFL\+$/i, services: ['nfl-plus'] },
  { match: /YouTube/i, services: ['youtube'] },
];

export interface Classified {
  services: ServiceId[];
  regional: boolean;
  known: boolean;
}

/** Unknown names fall back to "a TV provider", flagged so the UI can show the raw name. */
export function classify(name: string): Classified {
  const rule = BROADCASTER_RULES.find((r) => r.match.test(name.trim()));
  return rule ? { services: rule.services, regional: rule.regional ?? false, known: true } : { services: ['tv'], regional: false, known: false };
}
