import { describe, expect, it } from 'vitest';
import { classify } from './broadcasters';
import { addDays, easternDay, seasonFor } from './days';
import type { Broadcast } from './types';
import { resolveWatch, type WatchPrefs } from './watch';

const ny: WatchPrefs = { market: 'New York', services: ['league-pass', 'dazn', 'prime'] };
const b = (scope: Broadcast['scope'], name: string, kind: Broadcast['kind'] = 'tv'): Broadcast => ({ scope, name, kind });

describe('classify', () => {
  it.each([
    ['DAZN IND', 'dazn'],
    ['DAZN (YES)', 'dazn'],
    ['Peacock', 'peacock'],
    ['Prime Video', 'prime'],
    ['Bucks App', 'team-app'],
    ['Spectrum Sports Net +', 'team-app'],
    ['Jazz+', 'team-app'],
    ['ClipperVision', 'team-app'],
    ['Suns Live', 'team-app'],
    ['Pelicans.com', 'team-app'],
    ['Spectrum Sports Net', 'tv'],
    ['MNMT', 'tv'],
    ['KFAA-TV', 'antenna'],
    ['KUNP 16', 'antenna'],
    ["Arizona's Family 3TV", 'antenna'],
  ])('%s → %s', (name, svc) => {
    expect(classify(name).services[0]).toBe(svc);
    expect(classify(name).known).toBe(true);
  });

  it('flags names it does not know', () => {
    expect(classify('Some New Network')).toEqual({ services: ['tv'], exclusive: false, known: false });
  });
});

describe('resolveWatch', () => {
  it('sends out-of-market games to League Pass, ignoring other markets’ locals', () => {
    const r = resolveWatch({ home: 'SAC', away: 'MIN', broadcasts: [b('away', 'DAZN MIN', 'streaming')] }, ny);
    expect(r.status).toBe('watch');
    expect(r.options.map((o) => o.service)).toEqual(['league-pass']);
    expect(r.elsewhere).toEqual([]);
  });

  it('blacks out League Pass in market and uses the local stream', () => {
    const r = resolveWatch({ home: 'BKN', away: 'NOP', broadcasts: [b('home', 'DAZN (YES)', 'streaming'), b('away', 'GCSEN')] }, ny);
    expect(r.options).toEqual([{ label: 'DAZN (YES)', service: 'dazn', note: 'Local' }]);
  });

  it('says why when a local game is not on your services', () => {
    const r = resolveWatch({ home: 'NYK', away: 'CHA', broadcasts: [b('home', 'MSG')] }, ny);
    expect(r.status).toBe('none');
    expect(r.elsewhere).toEqual(['MSG']);
    expect(r.note).toMatch(/blacked out/);
  });

  it('blacks out League Pass for national exclusives', () => {
    const r = resolveWatch({ home: 'IND', away: 'MIA', broadcasts: [b('national', 'NBCSN'), b('national', 'Peacock', 'streaming'), b('home', 'DAZN IND')] }, ny);
    expect(r.status).toBe('none');
    expect(r.elsewhere).toEqual(['NBCSN', 'Peacock']);
    expect(r.note).toMatch(/National exclusive/);
  });

  it('finds a national game on a service you have', () => {
    const r = resolveWatch({ home: 'GSW', away: 'DEN', broadcasts: [b('national', 'Prime Video', 'streaming')] }, ny);
    expect(r.options[0]).toMatchObject({ service: 'prime', note: 'National' });
  });

  it('keeps League Pass for NBA TV games', () => {
    const r = resolveWatch({ home: 'DAL', away: 'POR', broadcasts: [b('national', 'NBA TV')] }, { market: null, services: ['league-pass'] });
    expect(r.options.map((o) => o.service)).toEqual(['league-pass']);
  });

  it('is tentative when nothing is posted yet', () => {
    expect(resolveWatch({ home: 'PHI', away: 'DET', broadcasts: [] }, ny).status).toBe('maybe');
    expect(resolveWatch({ home: 'NYK', away: 'DET', broadcasts: [] }, ny).status).toBe('none');
  });
});

describe('days', () => {
  it('puts a late West Coast tip on the Eastern day', () => {
    expect(easternDay('2026-12-11T03:30:00Z')).toBe('2026-12-10');
  });
  it('adds days across months', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });
  it('names seasons by the year they end', () => {
    expect(seasonFor('2026-12-10')).toBe(2027);
    expect(seasonFor('2027-04-10')).toBe(2027);
  });
});
