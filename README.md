# ygg-nfl

What's on tonight, and where you can watch it. Follow your teams, tell it your TV market and the
services you pay for, and every game resolves to "League Pass", "Prime Video", "blacked out,
it's on MSG", and so on. Standings, results, line scores and team box stats; no player stats.

```bash
cp .env.example .env
npm install
npm run backfill -- 2026-10-15   # this season so far
npm run dev                      # http://localhost:5195
```

See `CLAUDE.md` for the architecture and rules.
