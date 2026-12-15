import { liveInterval, getJson, useGame as useSportsGame, useGames, useStandings as useSportsStandings, useTeamGames as useSportsTeamGames } from '@mozabes/ygg-sports/ui';
import { useQuery } from '@tanstack/react-query';
import type { Game, StandingsResponse, Standing } from '@ygg-nfl/shared';

/** A week by slug ("14", "wild-card") or "current". */
export const useWeek = (slug: string) => useGames<Game>({ week: slug });
export const useGame = (id: string) => useSportsGame<Game>(id);
export const useStandings = () => useSportsStandings<Standing>();
export const useTeamGames = (abbr: string) => useSportsTeamGames<Game>(abbr);

/** The playoff picture: the standings and every playoff game of the season. Live while games are on. */
export const usePlayoffs = () =>
  useQuery({
    queryKey: ['playoffs'],
    queryFn: () => getJson<{ season: number; standings: StandingsResponse; games: Game[] }>('/playoffs'),
    refetchInterval: (q) => liveInterval(q.state.data?.games),
  });
