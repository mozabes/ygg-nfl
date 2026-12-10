import { useState } from 'react';
import { Checkbox, Grid, Heading, PageHeader, Select, Stack, Toggle } from '@mozabes/ygg-ui';
import { TeamList } from '../components/TeamList';
import { MARKETS, SERVICES } from '@ygg-nfl/shared';
import { setPrefs, toggleService, usePrefs } from '../lib/prefs';
import { applyTheme, storedTheme, type ThemeChoice } from '../lib/theme';

const THEMES: { value: ThemeChoice; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'system', label: 'Match device' },
];

export function Settings() {
  const prefs = usePrefs();
  const [theme, setTheme] = useState<ThemeChoice>(storedTheme());

  return (
    <>
      <PageHeader title="Settings" size="4xLarge" subtitle="Saved in this browser only. No account needed." />
      <Stack gap="3xLarge" style={{ marginTop: 40 }}>
        <section>
          <Heading level={2} size="xLarge" className="section-title">Teams you follow</Heading>
          <TeamList />
        </section>

        <section>
          <Heading level={2} size="xLarge" className="section-title">Where you watch from</Heading>
          <div className="narrow">
          <Select
            label="TV market"
            helpText="Sunday afternoon games of teams in your market are on your local CBS or FOX station; everything else regional is on Sunday Ticket."
            value={prefs.market ?? ''}
            onChange={(e) => setPrefs({ market: e.currentTarget.value || null })}
          >
            <option value="">Outside every team’s market</option>
            {MARKETS.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </Select>
          </div>
        </section>

        <section>
          <Heading level={2} size="xLarge" className="section-title">What you have</Heading>
          <Grid minColumnWidth="18rem" gap="large">
            {SERVICES.map((s) => (
              <Checkbox key={s.id} label={s.label} helpText={s.help} checked={prefs.services.includes(s.id)} onChange={() => toggleService(s.id)} />
            ))}
          </Grid>
        </section>

        <section>
          <Heading level={2} size="xLarge" className="section-title">Theme</Heading>
          <div className="btn-row" role="group" aria-label="Theme">
            {THEMES.map((o) => (
              <Toggle
                key={o.value}
                pressed={theme === o.value}
                onPressedChange={() => {
                  setTheme(o.value);
                  applyTheme(o.value);
                }}
              >
                {o.label}
              </Toggle>
            ))}
          </div>
        </section>
      </Stack>
    </>
  );
}
