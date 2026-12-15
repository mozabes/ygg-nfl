import { PlayoffsPage, SportsApp } from '@mozabes/ygg-sports/ui';
import { Masthead } from './components/Masthead';
import { league } from './league';
import { About } from './pages/About';
import { Game } from './pages/Game';
import { Seeds } from './pages/Playoffs';
import { Settings } from './pages/Settings';
import { Standings } from './pages/Standings';
import { Team } from './pages/Team';
import { Week } from './pages/Week';

/** The shared app with the NFL's own layouts. */
export function App() {
  return (
    <SportsApp
      league={league}
      masthead={<Masthead />}
      mastheadVariant="bar"
      pages={{ slate: <Week />, game: <Game />, team: <Team />, standings: <Standings />, settings: <Settings />, about: <About /> }}
      routes={[{ path: '/playoffs', element: <PlayoffsPage after={<Seeds />} /> }]}
    />
  );
}
