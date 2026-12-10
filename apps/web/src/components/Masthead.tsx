import { useEffect, useState } from 'react';
import { Button, Link, MoonIcon, Navbar, Stack, SunIcon, Text, useIsLinkActive } from '@mozabes/ygg-ui';
import { easternDay, seasonFor, seasonLabel } from '@ygg-nfl/shared';
import { applyTheme, isDark } from '../lib/theme';
import { formatLongDay } from '../lib/format';

function ThemeButton() {
  const [dark, setDark] = useState(isDark());
  useEffect(() => {
    const on = () => setDark(isDark());
    window.addEventListener('ygg-nfl:theme', on);
    return () => window.removeEventListener('ygg-nfl:theme', on);
  }, []);
  return (
    <Button className="icon-btn" onClick={() => applyTheme(dark ? 'light' : 'dark')} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
      {dark ? <SunIcon /> : <MoonIcon />}
    </Button>
  );
}

function NavItem({ href, end, children }: { href: string; end?: boolean; children: React.ReactNode }) {
  const active = useIsLinkActive()(href, end);
  return <Link href={href} className="nav-link" aria-current={active ? 'page' : undefined}>{children}</Link>;
}

/* The paper's masthead: title row, a heavy rule, then the section links on their own row. */
export function Masthead() {
  const today = easternDay();
  return (
    <Navbar
      stacked
      plainLinks
      navLabel="Main"
      className="mast"
      brand={
        <Link href="/" className="disp mast-title">
          YGG <Text as="span" size="inherit" className="accent">NBA</Text>
        </Link>
      }
      actions={
        <Stack direction="row" align="center" className="mast-right">
          <Text as="span" size="inherit" className="mono">
            {formatLongDay(today)} · {seasonLabel(seasonFor(today))}
          </Text>
          <ThemeButton />
        </Stack>
      }
    >
      <NavItem href="/" end>Tonight</NavItem>
      <NavItem href="/standings">Standings</NavItem>
      <NavItem href="/settings">Settings</NavItem>
    </Navbar>
  );
}
