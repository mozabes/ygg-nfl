import type { Conference } from './teams';
import type { Standing } from './types';

/** Seven teams per conference make it: four division winners (seeds 1–4) and three wild cards. */
export const PLAYOFF_SPOTS = 7;

export interface ConferencePicture {
  conf: Conference;
  /** Seeds 1–7 as ESPN has them today. */
  seeds: Standing[];
  /** Out of the top 7 but not eliminated. */
  hunt: Standing[];
  eliminated: Standing[];
  /** Wild Card weekend if the season ended today: seed 1 rests, 2–7, 3–6, 4–5. */
  wildCard: [Standing, Standing][];
}

export function picture(rows: Standing[], conf: Conference): ConferencePicture {
  const c = rows.filter((r) => r.conf === conf).sort((a, b) => a.seed - b.seed);
  const seeds = c.slice(0, PLAYOFF_SPOTS);
  const rest = c.slice(PLAYOFF_SPOTS);
  const s = (n: number) => seeds[n - 1];
  const wildCard = ([[2, 7], [3, 6], [4, 5]] as const)
    .map(([hi, lo]) => [s(hi), s(lo)] as const)
    .filter((p): p is readonly [Standing, Standing] => !!p[0] && !!p[1])
    .map((p) => [p[0], p[1]] as [Standing, Standing]);
  return { conf, seeds, hunt: rest.filter((r) => r.clincher !== 'e'), eliminated: rest.filter((r) => r.clincher === 'e'), wildCard };
}

/** What ESPN's clinch mark means, for a tooltip or a legend. */
export const CLINCH: Record<string, string> = {
  '*': 'Clinched home field',
  z: 'Clinched first-round bye',
  y: 'Clinched division',
  x: 'Clinched playoff berth',
  e: 'Eliminated',
};

export const record = (s: Pick<Standing, 'wins' | 'losses' | 'ties'>): string => `${s.wins}-${s.losses}${s.ties ? `-${s.ties}` : ''}`;
