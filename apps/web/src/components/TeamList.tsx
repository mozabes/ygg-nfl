import { Card, Grid, Link, Stack, Toggle } from '@mozabes/ygg-ui';
import { CONFERENCES, DIVISIONS, TEAMS } from '@ygg-nfl/shared';
import { toggleTeam, usePrefs } from '../lib/prefs';
import { Logo } from './Logo';

export function FollowButton({ abbr, name }: { abbr: string; name: string }) {
  const { teams } = usePrefs();
  const on = teams.includes(abbr);
  return (
    <Toggle size="small" pressed={on} onPressedChange={() => toggleTeam(abbr)} aria-label={`Follow the ${name}`}>
      {on ? 'Following' : 'Follow'}
    </Toggle>
  );
}

/** Every team by division, each with a follow button. Names link to the team page. */
export function TeamList() {
  return (
    <Stack gap="2xLarge">
      {CONFERENCES.map((c) => (
        <Grid key={c} minColumnWidth="17rem" gap="large">
          {DIVISIONS.map((d) => (
            <Card key={d} header={`${c} ${d}`}>
              <Stack gap="small">
                {TEAMS.filter((t) => t.conf === c && t.div === d).map((t) => (
                  <Stack key={t.abbr} direction="row" align="center" justify="between" gap="small">
                    <Link href={`/teams/${t.abbr}`} className="team-name">
                      <Logo abbr={t.abbr} size={32} />
                      {t.name}
                    </Link>
                    <FollowButton abbr={t.abbr} name={t.name} />
                  </Stack>
                ))}
              </Stack>
            </Card>
          ))}
        </Grid>
      ))}
    </Stack>
  );
}
