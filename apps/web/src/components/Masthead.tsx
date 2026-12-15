import { Masthead as SportsMasthead } from '@mozabes/ygg-sports/ui';
import * as theme from '../lib/theme';

/** One sticky bar (layout from ygg-sports): wordmark, sections, theme. */
export function Masthead() {
  return (
    <SportsMasthead
      variant="bar"
      league="NFL"
      theme={theme}
      links={[
        { href: '/', label: 'This week', end: true },
        { href: '/standings', label: 'Standings' },
        { href: '/playoffs', label: 'Playoffs' },
        { href: '/settings', label: 'Settings' },
      ]}
    />
  );
}
