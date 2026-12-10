import type { TeamBox } from '@ygg-nfl/shared';
import * as espn from './espn';

/**
 * Box scores for games in progress, fetched only when someone opens the game page and cached for
 * 30 s, so many viewers cost one request. Never stored: the final box is saved when it ends.
 */
const cache = new Map<string, { at: number; box: Promise<TeamBox[]> }>();

export function liveBox(gameId: string): Promise<TeamBox[]> {
  const hit = cache.get(gameId);
  if (hit && Date.now() - hit.at < 30_000) return hit.box;
  const box = espn.teamBox(gameId).catch(() => [] as TeamBox[]);
  cache.set(gameId, { at: Date.now(), box });
  for (const [id, v] of cache) if (Date.now() - v.at > 10 * 60_000) cache.delete(id);
  return box;
}
