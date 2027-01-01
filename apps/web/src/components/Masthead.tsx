import { Masthead as SportsMasthead } from '@mozabes/ygg-sports/ui';

/** One sticky bar (layout from ygg-sports): wordmark, sections, the menu of sports. */
export function Masthead() {
  return (
    <SportsMasthead
      league="NFL"
      links={[
        { href: '/', label: 'This week', end: true },
        { href: '/standings', label: 'Standings' },
        { href: '/playoffs', label: 'Playoffs' },
        { href: '/settings', label: 'Settings' },
      ]}
    />
  );
}
