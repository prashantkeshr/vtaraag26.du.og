import { Languages } from 'lucide-react';
import { Link } from 'react-router-dom';
import { langs, localPages } from '../data/games/local';
import { gameUrl, localUrl } from '../lib/routes';
import type { Game } from '../types/game';

/** Links to the same game page in its other languages. */
export function LanguageLinks({ game, current }: { game: Game; current: string }) {
  const list = localPages[game.slug];
  if (!list) return null;
  const all = [{ lang: 'en', label: 'English', to: gameUrl(game.slug) }, ...list.map((l) => ({ lang: l.lang as string, label: langs[l.lang].label, to: localUrl(game.slug, l.lang) }))];
  return (
    <nav className="lang-links" aria-label="Languages" dir="ltr">
      <Languages size={16} aria-hidden="true" />
      {all
        .filter((l) => l.lang !== current)
        .map((l) => (
          <Link key={l.lang} to={l.to} lang={l.lang} hrefLang={l.lang} className="chip chip--button">
            {l.label}
          </Link>
        ))}
    </nav>
  );
}
