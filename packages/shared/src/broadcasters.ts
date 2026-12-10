/**
 * HAND-MAINTAINED. Maps broadcaster names, as the schedule source spells them, to the services
 * that carry them. This file is the heart of "where do I watch": when a new name shows up as
 * "unknown" on a game page, add a rule here. Rules are tried in order; the first match wins.
 *
 * Rights change every season or two (2025–26 brought ESPN/ABC, NBC/Peacock and Prime Video;
 * regional networks keep moving to team apps, DAZN and local stations). Check the list each fall.
 */

export type ServiceId =
  | 'league-pass'
  | 'prime'
  | 'peacock'
  | 'espn'
  | 'nba-tv'
  | 'dazn'
  | 'team-app'
  | 'tv'
  | 'antenna';

export interface Service {
  id: ServiceId;
  label: string;
  help: string;
}

export const SERVICES: readonly Service[] = [
  { id: 'league-pass', label: 'NBA League Pass', help: 'Out-of-market games. Local and national games are blacked out.' },
  { id: 'prime', label: 'Prime Video', help: 'National games, mostly Thursdays.' },
  { id: 'peacock', label: 'Peacock', help: 'NBC’s national games.' },
  { id: 'espn', label: 'ESPN app', help: 'ESPN and ABC games, with an ESPN subscription.' },
  { id: 'nba-tv', label: 'NBA TV', help: 'The league’s channel.' },
  { id: 'dazn', label: 'DAZN', help: 'Some teams’ local streams. In-market only.' },
  { id: 'team-app', label: 'Team apps', help: 'A team’s own streaming app or site. In-market only.' },
  { id: 'tv', label: 'Cable or live TV', help: 'A TV provider: national cable channels and regional sports networks.' },
  { id: 'antenna', label: 'Antenna', help: 'Free over-the-air local stations.' },
];

export const serviceLabel = (id: ServiceId): string => SERVICES.find((s) => s.id === id)?.label ?? id;

export interface BroadcasterRule {
  match: RegExp;
  /** Any one of these services gets you the broadcast. */
  services: ServiceId[];
  /** A national broadcast that blacks the game out on League Pass. */
  exclusive?: boolean;
}

export const BROADCASTER_RULES: readonly BroadcasterRule[] = [
  { match: /^DAZN\b/i, services: ['dazn'] },
  { match: /^ABC$/i, services: ['tv', 'antenna', 'espn'], exclusive: true },
  { match: /^ESPN\s?2?$|^ESPN Deportes$/i, services: ['tv', 'espn'], exclusive: true },
  { match: /^NBC$/i, services: ['tv', 'antenna', 'peacock'], exclusive: true },
  { match: /^NBCSN$/i, services: ['tv'], exclusive: true },
  { match: /Peacock/i, services: ['peacock'], exclusive: true },
  { match: /Prime Video|Amazon/i, services: ['prime'], exclusive: true },
  { match: /^NBA TV$/i, services: ['tv', 'nba-tv'] },
  // A team's own app or site: "Bucks App", "Jazz+", "BlazerVision", "Pelicans.com", "Suns Live".
  { match: /\bApp\b|\+\s*$|Vision$|^MavsTV$|Live$|\.com$|^KnicksGo|^GCSEN$/i, services: ['team-app'] },
  // Regional sports networks.
  {
    match: /FanDuel|^FDSN|Spectrum Sports|^MSG|^YES|NBC Sports|^MNMT|Monumental|Altitude|Space City|Root Sports|Chicago Sports|^CHSN|SportsNet|^MyMi|Gulf Coast/i,
    services: ['tv'],
  },
  // Over-the-air stations: call signs (KFAA-TV, KUNP 16, WGN) and branded locals.
  { match: /^[KW][A-Z]{2,3}\b|3TV|Arizona.s Family/i, services: ['antenna', 'tv'] },
];

export interface Classified {
  services: ServiceId[];
  exclusive: boolean;
  known: boolean;
}

/** Unknown names fall back to "a TV provider", flagged so the UI can show the raw name. */
export function classify(name: string): Classified {
  const rule = BROADCASTER_RULES.find((r) => r.match.test(name.trim()));
  return rule
    ? { services: rule.services, exclusive: rule.exclusive ?? false, known: true }
    : { services: ['tv'], exclusive: false, known: false };
}
