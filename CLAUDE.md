# ygg-nfl — Claude Code context

NFL games by **week**, where to watch them, followed teams first, standings, a **Playoffs** page,
scores, team box stats and NFL YouTube highlights. Public, no accounts: prefs in `localStorage`.
Will live at `nfl.mikeobrien.io` (server 4002, web dev 5195; see `ygg-platform/ports.md`).

## Status: scaffold (2026-12-09)

Copied from `../ygg-nba` (same stack, same ygg-ui setup) and renamed. **Only `packages/shared/src/teams.ts`
is NFL so far**; everything else is still NBA logic and will not typecheck until ported. Port in this order:

1. **Weeks, not days.** `days.ts` → `weeks.ts`: season weeks 1–18 (`seasontype=2`) and playoff rounds
   (`seasontype=3`: Wild Card, Divisional, Conference, Super Bowl). ESPN's scoreboard gives the current
   week and a calendar of week date ranges (`leagues[0].calendar`). Routes: `/` = current week,
   `/week/:n`, `/playoffs`. The week page shows week N with links to N−1 and N+1; there is no day view.
2. **espn.ts:** `site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?seasontype=2&week=N&dates=<season>`,
   one request per week. `week.teamsOnBye` gives byes (show them). Box: `summary?event=<id>` team stats.
   Standings: `apis/v2/sports/football/nfl/standings` (by division).
3. **db.ts:** games keyed by season + seasontype + week instead of day.
4. **Standings:** by conference, each division a table (W-L-T, PCT, division and conference records,
   PF/PA, streak). Ties exist in the NFL: W-L-T everywhere.
5. **Playoffs** (new): before January, the projected picture per conference: seeds 1–7 (4 division
   winners by record, then 3 wild cards), "in the hunt" teams, clinched/eliminated marks from ESPN's
   standings (`clincher` field). Once seasontype 3 starts, the real bracket with results.
   Seeding tiebreakers are complex: show ESPN's seed when it gives one rather than computing ours.
6. **Where to watch:** NFL TV differs from the NBA: Sunday afternoon games are regional on CBS/FOX
   (in market = the team's market, else NFL Sunday Ticket), primetime and Thursday/Monday are national
   (NBC/Peacock, ESPN/ABC, Prime Video, Netflix), out-of-market Sunday afternoon = Sunday Ticket.
   Rewrite `broadcasters.ts` + `watch.ts` + their tests for this.
7. **Highlights:** NFL's YouTube channel posts "Team vs. Team Highlights | Week N" style titles;
   adapt `matchHighlight` (by week, not date) and the uploads playlist id. Keep `quota.ts` as is.
8. **Logos:** `apps/web/public/logos/<ABBR>.webp` + `-dark.webp` from ESPN's NFL logo CDN
   (`teamlogos/nfl/500/<abbr>.png`, `500-dark`).
9. **Design:** NOT the NBA paper look. Pick a direction from the mood board, then rewrite
   `styles/theme.css` (tokens) and `styles/app.css` (layout).

## Rules (carried over from ygg-nba)

- **ygg-ui for everything** (`../ygg-ui`, linked as a folder; `npx --no-install ygg-ui docs <Name>`,
  `npx --no-install ygg-ui check apps/web/src` must stay clean). If ygg-ui lacks a look, add it to
  ygg-ui; no override rules in app CSS that reach inside components.
- ESPN's public JSON only, all parsing in `apps/server/src/espn.ts`, polite (~250 ms apart, poll only
  while live). A finished game with its box is never rewritten.
- A first visit with no settings shows every game with real broadcast listings; settings only personalize.
- Spacing generous but not airy; buttons in a row have gaps, never joined.
- Player stats are out of scope.
