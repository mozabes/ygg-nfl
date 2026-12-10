import { describe, expect, it } from 'vitest';
import { matchHighlight } from './highlights';

describe('matchHighlight', () => {
  it('reads a regular-season title', () => {
    expect(matchHighlight('Dallas Cowboys vs Seattle Seahawks Game Highlights | 2026 NFL Season Week 13')).toEqual({
      teams: ['DAL', 'SEA'], season: 2026, seasonType: 2, week: 13, kind: 'full',
    });
  });
  it('reads a playoff round', () => {
    expect(matchHighlight('Buffalo Bills vs Kansas City Chiefs Game Highlights | 2026 NFL Divisional Round')).toMatchObject({ seasonType: 3, week: 2 });
    expect(matchHighlight('Eagles vs Chiefs Game Highlights | Super Bowl LXI')).toBeNull(); // no season year
  });
  it('tells the two LA and NY teams apart by nickname', () => {
    expect(matchHighlight('New York Jets vs Los Angeles Rams Game Highlights | 2026 NFL Season Week 2')?.teams).toEqual(['NYJ', 'LAR']);
  });
  it('forgives typos, holiday names, a missing season and a misplaced week', () => {
    expect(matchHighlight('Cincinatti Bengals vs. Cleveland Browns Game Highlights | NFL 2026 Season Week 13')?.teams).toEqual(['CIN', 'CLE']);
    expect(matchHighlight('Minnesota Vikings vs New Orleans Saint Game Highlights | NFL 2026 Season Week 5')?.teams).toEqual(['MIN', 'NO']);
    expect(matchHighlight('Chicago Bears vs. Detroit Lions Thanksgiving Day Game Highlights | 2026 NFL Season Week 12')).toMatchObject({ week: 12 });
    expect(matchHighlight('Carolina Panthers vs. Atlanta Falcons Game Highlights | NFL Week 2', '2026-09-20T20:00:00Z')).toMatchObject({ season: 2026, week: 2 });
    expect(matchHighlight('New England Patriots vs. Seattle Seahawks Game Highlights Week 1 | NFL 2026')).toMatchObject({ week: 1 });
    expect(matchHighlight('Cleveland Browns vs Tampa Bay Buccaneers Game Highlights', '2026-09-20T20:00:00Z')).toMatchObject({ week: 0 });
  });
  it('reads plain "Highlights" and full game replays', () => {
    expect(matchHighlight('Buffalo Bills vs Minnesota Vikings Highlights | 2026 NFL Season Week 9')).toMatchObject({ teams: ['BUF', 'MIN'], week: 9, kind: 'full' });
    expect(matchHighlight('CARDINAL COMEBACK! Arizona Cardinals vs. Dallas Cowboys FULL GAME | NFL 2026 Season Week 8')).toMatchObject({ teams: ['ARI', 'DAL'], kind: 'extended' });
    expect(matchHighlight('Cardinals vs. Cowboys Week 8 Recap | NFL Daily')).toBeNull();
  });
  it('ignores previews and other videos', () => {
    expect(matchHighlight('Minnesota Vikings vs New England Patriots | 2026 Week 14 Game Preview')).toBeNull();
    expect(matchHighlight('Week 13 Mic\'d Up! | Game Day All Access')).toBeNull();
  });
});
