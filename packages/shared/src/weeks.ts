/**
 * The schedule is weeks, not days. ESPN numbers them per season type: regular season (2) weeks
 * 1–18, then playoffs (3): 1 Wild Card, 2 Divisional, 3 Conference Championships, 4 Pro Bowl
 * (skipped: not a real game), 5 Super Bowl.
 */
export interface WeekRef {
  seasonType: 2 | 3;
  week: number;
}

export const REGULAR_WEEKS = 18;
const ROUNDS: Record<number, { name: string; slug: string }> = {
  1: { name: 'Wild Card', slug: 'wild-card' },
  2: { name: 'Divisional', slug: 'divisional' },
  3: { name: 'Conference Championships', slug: 'conference' },
  5: { name: 'Super Bowl', slug: 'super-bowl' },
};
export const PLAYOFF_ROUNDS = [1, 2, 3, 5] as const;

/** Every week of a season, in order. */
export const ALL_WEEKS: readonly WeekRef[] = [
  ...Array.from({ length: REGULAR_WEEKS }, (_, i): WeekRef => ({ seasonType: 2, week: i + 1 })),
  ...PLAYOFF_ROUNDS.map((week): WeekRef => ({ seasonType: 3, week })),
];

const idx = (w: WeekRef) => ALL_WEEKS.findIndex((x) => x.seasonType === w.seasonType && x.week === w.week);
export const sameWeek = (a: WeekRef, b: WeekRef) => a.seasonType === b.seasonType && a.week === b.week;
export const prevWeek = (w: WeekRef): WeekRef | null => ALL_WEEKS[idx(w) - 1] ?? null;
export const nextWeek = (w: WeekRef): WeekRef | null => {
  const i = idx(w);
  return i < 0 ? null : (ALL_WEEKS[i + 1] ?? null);
};

/** "Week 14", "Wild Card", "Super Bowl". */
export const weekName = (w: WeekRef): string => (w.seasonType === 2 ? `Week ${w.week}` : (ROUNDS[w.week]?.name ?? `Playoffs ${w.week}`));
/** Short form for buttons: "Wk 14", "Wild Card". */
export const weekShort = (w: WeekRef): string => (w.seasonType === 2 ? `Wk ${w.week}` : (ROUNDS[w.week]?.name ?? `P${w.week}`));

/** URL slug: "14" for a regular week, "wild-card" etc. for a round. */
export const weekSlug = (w: WeekRef): string => (w.seasonType === 2 ? String(w.week) : (ROUNDS[w.week]?.slug ?? `p${w.week}`));
export function parseWeekSlug(s: string): WeekRef | null {
  if (/^\d{1,2}$/.test(s)) {
    const n = Number(s);
    return n >= 1 && n <= REGULAR_WEEKS ? { seasonType: 2, week: n } : null;
  }
  const round = Object.entries(ROUNDS).find(([, r]) => r.slug === s);
  return round ? { seasonType: 3, week: Number(round[0]) } : null;
}
