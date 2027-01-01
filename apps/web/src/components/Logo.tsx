import { BASE } from '@mozabes/ygg-sports/web';
import { team } from '@ygg-nfl/shared';

/**
 * A team's logo at `size` px. Both the light and dark versions are in the page; theme.css shows
 * the one that suits the current theme, so a theme switch needs no re-render.
 * Files: public/logos/<ABBR>.webp and <ABBR>-dark.webp (192 px, from ESPN's logo CDN).
 */
export function Logo({ abbr, size = 32, className = '' }: { abbr: string; size?: number; className?: string }) {
  const t = team(abbr);
  const alt = t ? `${t.city} ${t.name}` : abbr;
  return (
    <span className={`logo ${className}`} style={{ width: size, height: size }}>
      <img className="logo-light" src={`${BASE}logos/${abbr}.webp`} alt={alt} width={size} height={size} loading="lazy" decoding="async" />
      <img className="logo-dark" src={`${BASE}logos/${abbr}-dark.webp`} alt={alt} width={size} height={size} loading="lazy" decoding="async" />
    </span>
  );
}
