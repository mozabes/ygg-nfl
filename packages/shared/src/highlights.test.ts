import { describe, expect, it } from 'vitest';
import { matchHighlight } from './highlights';

describe('matchHighlight', () => {
  it('reads a full game highlights title with a tournament tag', () => {
    expect(matchHighlight('CELTICS at HAWKS | EMIRATES NBA CUP 🏆  | FULL GAME HIGHLIGHTS | December 8, 2026')).toEqual({
      away: 'BOS', home: 'ATL', day: '2026-12-08', kind: 'full',
    });
  });
  it('marks extended cuts', () => {
    expect(matchHighlight('EXTENDED: SPURS at GRIZZLIES | EMIRATES NBA CUP 🏆 | FULL GAME HIGHLIGHTS | December 8, 2026')).toMatchObject({
      away: 'SAS', home: 'MEM', kind: 'extended',
    });
  });
  it('handles two-word and numeric nicknames', () => {
    expect(matchHighlight('TRAIL BLAZERS at 76ERS | FULL GAME HIGHLIGHTS | January 3, 2027')).toEqual({
      away: 'POR', home: 'PHI', day: '2027-01-03', kind: 'full',
    });
  });
  it('forgives small typos in team names', () => {
    expect(matchHighlight('SUNS at PELCIANS | FULL GAME HIGHLIGHTS | November 23, 2026')).toEqual({
      away: 'PHX', home: 'NOP', day: '2026-11-23', kind: 'full',
    });
  });
  it('ignores clips and recaps', () => {
    expect(matchHighlight('Wemby & The Spurs Can’t Be Stopped 👀 | 10-Game Win Streak Highlights')).toBeNull();
    expect(matchHighlight('LeBron James & VJ Edgecombe Put on a Dunk Show With Back-to-Back Highlights 🏆 | December 4, 2026')).toBeNull();
    expect(matchHighlight("NBA's Top 5 Plays of the Night | December 8, 2026")).toBeNull();
    expect(matchHighlight("NBA's Nightly Recap | December 8, 2026")).toBeNull();
    expect(matchHighlight('Wemby is going off! 🔥')).toBeNull();
  });
});
