import { Link, Navbar, Text, ThemeToggle, useIsLinkActive } from '@mozabes/ygg-ui';
import type { ReactNode } from 'react';
import { applyTheme, isDark } from '../lib/theme';

function NavItem({ href, end, children }: { href: string; end?: boolean; children: ReactNode }) {
  const active = useIsLinkActive()(href, end);
  return <Link href={href} className="nav-link" aria-current={active ? 'page' : undefined}>{children}</Link>;
}

/** One sticky bar: wordmark, sections, theme. */
export function Masthead() {
  return (
    <Navbar
      contained="custom"
      sticky
      plainLinks
      wrapLinks
      linksAlign="end"
      navLabel="Main"
      className="mast"
      brand={
        <Link href="/" className="wordmark">
          YGG <Text as="span" size="inherit" className="accent">NFL</Text>
        </Link>
      }
      actions={<ThemeToggle target="html" defaultTheme={isDark() ? 'dark' : 'light'} onChange={(t) => applyTheme(t === 'light' ? 'light' : 'dark')} />}
    >
      <NavItem href="/" end>This week</NavItem>
      <NavItem href="/standings">Standings</NavItem>
      <NavItem href="/playoffs">Playoffs</NavItem>
      <NavItem href="/settings">Settings</NavItem>
    </Navbar>
  );
}
