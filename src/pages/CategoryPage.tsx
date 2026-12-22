import { ArrowLeft, Gamepad2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { GameBrowser } from '../components/GameBrowser';
import { EmptyState } from '../components/States';
import { getCategory } from '../data/categories';
import { gamesInCategory, isPlayable } from '../data/games';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import NotFoundPage from './NotFoundPage';
import { categoryMeta } from '../lib/seo';

export default function CategoryPage() {
  const { id } = useParams();
  const cat = getCategory(id ?? '');
  useDocumentMeta(cat ? categoryMeta(cat) : null);
  if (!cat) return <NotFoundPage />;
  const count = gamesInCategory(cat.id).filter(isPlayable).length;

  return (
    <div className="page">
      <header className="page__head page__head--cat" style={{ ['--cat-hue' as string]: cat.hue }}>
        <Link to="/categories/" className="back-link">
          <ArrowLeft size={14} aria-hidden="true" /> All categories
        </Link>
        <h1 className="page__title">{cat.name.toUpperCase()} GAMES</h1>
        <p className="page__lead">{cat.intro}</p>
        <ul className="subcats" aria-label="Subcategories">
          {cat.subcategories.map((s) => (
            <li key={s}>
              <Link to={`/discover/?q=${encodeURIComponent(s.toLowerCase())}`} className="chip chip--button">
                {s}
              </Link>
            </li>
          ))}
        </ul>
      </header>
      {count === 0 ? (
        <EmptyState
          icon={<Gamepad2 size={28} />}
          title="NOTHING HERE YET"
          body="Games for this category are in development."
          action={
            <Link to="/discover/?playable=1" className="btn btn--primary">
              DISCOVER GAMES
            </Link>
          }
        />
      ) : (
        <GameBrowser fixedCategory={cat.id} showSearch={false} />
      )}
    </div>
  );
}
