import { describe, expect, it } from 'vitest';
import { resolveWatch } from './watch';
import type { Broadcast } from './types';

const nat = (name: string): Broadcast => ({ scope: 'national', name, kind: 'tv' });
// Sunday Dec 13 2026, 1:00 PM ET, and the same Sunday at 8:20 PM ET.
const SUN_1PM = '2026-12-13T18:00:00Z';
const SUN_NIGHT = '2026-12-14T01:20:00Z';

describe('resolveWatch', () => {
  it('a Sunday CBS game in your market is on your local station', () => {
    const r = resolveWatch({ home: 'NYG', away: 'DAL', start: SUN_1PM, broadcasts: [nat('FOX')] }, { market: 'New York', services: ['antenna'] });
    expect(r.status).toBe('watch');
    expect(r.options[0]).toMatchObject({ label: 'FOX', note: 'Local' });
  });
  it('a Sunday regional game out of market is on Sunday Ticket', () => {
    const r = resolveWatch({ home: 'KC', away: 'DEN', start: SUN_1PM, broadcasts: [nat('CBS')] }, { market: 'New York', services: ['sunday-ticket', 'antenna'] });
    expect(r.status).toBe('watch');
    expect(r.options[0]).toMatchObject({ service: 'sunday-ticket' });
  });
  it('without Sunday Ticket, an out-of-market regional game is only a maybe', () => {
    const r = resolveWatch({ home: 'KC', away: 'DEN', start: SUN_1PM, broadcasts: [nat('CBS')] }, { market: 'New York', services: ['antenna'] });
    expect(r.status).toBe('maybe');
  });
  it('Sunday night on NBC is national everywhere', () => {
    const r = resolveWatch({ home: 'KC', away: 'DEN', start: SUN_NIGHT, broadcasts: [nat('NBC'), nat('Peacock')] }, { market: 'New York', services: ['peacock'] });
    expect(r.status).toBe('watch');
    expect(r.options[0]).toMatchObject({ service: 'peacock', note: 'National' });
  });
  it('Thursday on Prime needs Prime', () => {
    const r = resolveWatch({ home: 'NE', away: 'MIN', start: '2026-12-11T01:15:00Z', broadcasts: [nat('Prime Video')] }, { market: null, services: ['antenna'] });
    expect(r.status).toBe('none');
    expect(r.elsewhere).toEqual(['Prime Video']);
  });
});
