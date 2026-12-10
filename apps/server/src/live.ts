import { shortCache } from '@mozabes/ygg-sports/server';
import type { TeamBox } from '@ygg-nfl/shared';
import * as espn from './espn';

/**
 * Box scores for games in progress, fetched only when someone opens the game page and cached for
 * 30 s, so many viewers cost one request. Never stored: the final box is saved when it ends.
 */
export const liveBox = shortCache<TeamBox[]>((gameId) => espn.teamBox(gameId), []);
