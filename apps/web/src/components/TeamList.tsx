import { Heading, Link, Toggle } from '@mozabes/ygg-ui';
import { TEAMS, type Conference } from '@ygg-nfl/shared';
import { toggleTeam, usePrefs } from '../lib/prefs';
import { Logo } from './Logo';

export function FollowButton({ abbr, name }: { abbr: string; name: string }) {
  const { teams } = usePrefs();
  const on = teams.includes(abbr);
  return (
    <Toggle pressed={on} onPressedChange={() => toggleTeam(abbr)} className="follow" aria-label={`Follow the ${name}`}>
      {on ? 'Following' : 'Follow'}
    </Toggle>
  );
}

/** Every team, East then West, each with a follow button. Names link to the team page. */
export function TeamList() {
  const conf = (c: Conference) => TEAMS.filter((t) => t.conf === c).sort((a, b) => a.city.localeCompare(b.city));
  return (
    <div className="conf-lists">
      {(['East', 'West'] as const).map((c) => (
        <section key={c}>
          <Heading level={3} className="disp conf-title">{c}</Heading>
          <div className="team-grid">
            {conf(c).map((t) => (
              <div key={t.abbr} className="team-cell">
                <Link href={`/teams/${t.abbr}`} className="team-name">
                  <Logo abbr={t.abbr} size={36} />
                  {t.city} {t.name}
                </Link>
                <FollowButton abbr={t.abbr} name={t.name} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
