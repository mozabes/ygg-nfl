import { createTheme } from '@mozabes/ygg-sports/web';

export { THEME_CHOICES, type ThemeChoice } from '@mozabes/ygg-sports/web';

/** Dark unless the viewer picked otherwise. The bar colours match the page background. */
export const { storedTheme, isDark, applyTheme, initTheme, useTheme, useIsDark } = createTheme({
  key: 'ygg-nfl:theme',
  fallback: 'dark',
  barColor: { dark: '#0b1018', light: '#eef2f6' },
});
