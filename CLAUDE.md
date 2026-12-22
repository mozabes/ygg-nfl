# ygg-nfl — Claude Code context

NFL games by **week**, where to watch them, followed teams first, standings, a **Playoffs** page,
scores, team box stats and NFL YouTube highlights. Public, no accounts: prefs in `localStorage`.
Will live at `ygg-nfl.mikeobrien.io` (server 4002, web dev 5195; see `ygg-platform/ports.md`); not deployed.

## Commands

```bash
npm run dev            # server (:4002, syncs from ESPN) + web (:5195)
npm run backfill       # every week of the current season (23 requests), boxes, standings
npm run sync           # the current week and the ones either side, boxes, standings, highlights
npm run highlights     # YouTube sync + coverage report (highlights:report = no API calls)
npm run typecheck && npx vitest run
```

## How it works

- **Layout:** the app is a league on ygg-sports' shared app, with the NFL's own layouts.
  `apps/server/src/league.ts` (the ESPN feed and hooks, weeks, standings row, highlight matcher, the
  `/playoffs` route: `createSportsServer` does the store, week-by-week sync, scheduler and API);
  `apps/web/src/league.tsx` (the `UiLeague`) and `App.tsx`, which hands `SportsApp` the NFL's own
  pages (Week of game cards, Game, Team, Standings, Settings, About, Playoffs) in place of the shared
  ones; data comes from the shared hooks (`lib/api.ts`). `styles/theme.css` and `app.css` (the NFL
  doesn't use ygg-sports' content.css).
- **Weeks, not days** (`packages/shared/src/weeks.ts`): regular season weeks 1–18 (`seasontype=2`),
  playoffs (`seasontype=3`: 1 Wild Card, 2 Divisional, 3 Conference, 5 Super Bowl; 4 is the Pro Bowl,
  skipped). URLs: `/` current week, `/week/14`, `/week/wild-card`. "Current" = the earliest week with
  a game not yet final.
- **ESPN:** one scoreboard request per week (`?seasontype&week&dates=<season>`), which also gives the
  byes. Standings carry ESPN's `playoffSeed` (1–16 per conference, tiebreakers included) and `clincher`
  (`*` home field, `z` bye, `y` division, `x` in, `e` out): the Playoffs page uses those, never its own math.
- **Playoffs page:** before the postseason, seeds 1–7 per conference, the Wild Card pairs (2–7, 3–6, 4–5),
  in the hunt, eliminated. Once seasontype 3 games exist, the real bracket round by round above that.
- **Where to watch** (`watch.ts`): Sunday games kicking off before 7 PM ET on CBS/FOX are regional (local
  station in the team's market, otherwise Sunday Ticket, or your station only if it picks the game);
  everything else is national. `broadcasters.ts` maps names to services: add a rule, with a test.
- **Highlights:** "Away vs Home Game Highlights | 2026 NFL Season Week 13" (plus typos, "Thanksgiving Day",
  plain "Highlights", "FULL GAME" replays stored as extended). Matched by team pair + season + week; a title
  with no week takes the pair's game in the 4 days before upload. **The NFL blocks embedding**, so the game
  page shows the thumbnail linking to YouTube. Quota handling as in ygg-nba (ygg-sports' `createQuota`).
- **Playoffs** (`/playoffs`): the shared bracket (`reseed: true`: later opponents wait for the
  games) with the NFL's seed lists, Wild Card weekend and the hunt under it (`pages/Playoffs.tsx`).
- **Look:** night game under the lights. `styles/theme.css` (tokens: slate, chalk, pylon orange, Barlow
  Condensed / Barlow / JetBrains Mono, rounded cards), `styles/app.css` (layout only). The shell, the sticky masthead and the page frame come
  from ygg-sports (`/ui`, `layout.css`; NFL sets the `--ys-*` frame values in theme.css), not `content.css`.
- Logos: `apps/web/public/logos/<ABBR>.webp` + `-dark.webp`, 192px, from ESPN's NFL logo CDN.

## Rules (carried over from ygg-nba)

- **ygg-sports** (`../ygg-sports`, linked as a folder) is the app: server (store, ESPN reader, sync,
  scheduler, API), web (data hooks, pages, components, layout, CSS), watch resolvers, highlights,
  prefs and themes. This repo holds only what is the league's: its data functions (`league.ts`,
  `packages/shared`), its own layouts and its theme. Anything two leagues would copy goes there;
  after changing it, typecheck and test every sports app.
- **ygg-ui for everything** (`../ygg-ui`, linked as a folder; `npx --no-install ygg-ui docs <Name>`,
  `npx --no-install ygg-ui check apps/web/src` must stay clean). If ygg-ui lacks a look, add it to
  ygg-ui; no override rules in app CSS that reach inside components.
- ESPN's public JSON only, all parsing in ygg-sports' `src/server/espn.ts`, with this league's hooks in `apps/server/src/league.ts`, polite (~250 ms apart, poll only
  while live). A finished game with its box is never rewritten.
- A first visit with no settings shows every game with real broadcast listings; settings only personalize.
- Spacing generous but not airy; buttons in a row have gaps, never joined.
- Player stats are out of scope.
