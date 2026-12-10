import { useQuery } from '@tanstack/react-query';
import type { Game, GameDetail, StandingsResponse, WeekResponse } from '@ygg-nfl/shared';

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`/api${path}`);
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json() as Promise<T>;
}

/** Poll every 30 s while a game is on or about to start; otherwise every 10 minutes. */
const liveInterval = (games: Game[] | undefined) => {
  const soon = Date.now() + 10 * 60_000;
  return games?.some((g) => g.state === 'in' || (g.state === 'pre' && Date.parse(g.start) <= soon)) ? 30_000 : 600_000;
};

/** A week by slug ("14", "wild-card") or "current". */
export const useWeek = (slug: string) =>
  useQuery({
    queryKey: ['week', slug],
    queryFn: () => get<WeekResponse>(`/weeks/${slug}`),
    refetchInterval: (q) => liveInterval(q.state.data?.games),
  });

export const usePlayoffs = () =>
  useQuery({
    queryKey: ['playoffs'],
    queryFn: () => get<{ season: number; standings: StandingsResponse; games: Game[] }>('/playoffs'),
    refetchInterval: (q) => liveInterval(q.state.data?.games),
  });

export const useGame = (id: string) =>
  useQuery({
    queryKey: ['game', id],
    queryFn: () => get<GameDetail>(`/games/${encodeURIComponent(id)}`),
    refetchInterval: (q) => liveInterval(q.state.data ? [q.state.data] : undefined),
  });

export const useStandings = () => useQuery({ queryKey: ['standings'], queryFn: () => get<StandingsResponse>('/standings') });

export const useTeamGames = (abbr: string) =>
  useQuery({
    queryKey: ['team', abbr],
    queryFn: () => get<{ team: string; season: number; games: Game[]; stats: Record<string, Record<string, string>> }>(`/teams/${abbr}/games`),
    refetchInterval: (q) => liveInterval(q.state.data?.games),
  });
