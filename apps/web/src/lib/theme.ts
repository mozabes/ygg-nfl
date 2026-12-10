export type ThemeChoice = 'dark' | 'light' | 'system';

const KEY = 'ygg-nfl:theme';

/** Dark unless the viewer picked otherwise. */
export const storedTheme = (): ThemeChoice => {
  const v = localStorage.getItem(KEY);
  return v === 'light' || v === 'system' ? v : 'dark';
};

const prefersDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;

export const isDark = (choice: ThemeChoice = storedTheme()) => choice === 'dark' || (choice === 'system' && prefersDark());

/** Puts the ygg-ui theme class on <html>. */
export function applyTheme(choice: ThemeChoice) {
  localStorage.setItem(KEY, choice);
  const dark = isDark(choice);
  const root = document.documentElement;
  root.classList.remove('ygg-theme-light', 'ygg-theme-dark');
  root.classList.add(dark ? 'ygg-theme-dark' : 'ygg-theme-light');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0f0f0e' : '#ffffff');
  window.dispatchEvent(new Event('ygg-nfl:theme'));
}

export function initTheme() {
  applyTheme(storedTheme());
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (storedTheme() === 'system') applyTheme('system');
  });
}
