import { createPrefs } from '@mozabes/ygg-sports/web';
import type { ServiceId } from '@ygg-nfl/shared';

/** Followed teams, TV market and services. Kept in this browser only: no accounts. */
export const prefs = createPrefs<ServiceId>('ygg-nfl:prefs');
export const { usePrefs, setPrefs, toggleTeam, toggleService } = prefs;
