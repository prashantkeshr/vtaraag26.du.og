import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { GameGrid } from '../components/GameGrid';
import { getCollection } from '../data/collections';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { collectionGames, collectionMeta, collections } from '../lib/seo';
import { collectionUrl } from '../lib/routes';
import NotFoundPage from './NotFoundPage';

export default function CollectionPage() {
  const { id } = useParams();
  const col = getCollection(id);
  useDocumentMeta(col ? collectionMeta(col) : null);
  if (!col) return <NotFoundPage />;

  return (
    <div className="page">
      <header className="page__head">
        <Link to="/discover/" className="back-link">
          <ArrowLeft size={14} aria-hidden="true" /> All games
        </Link>
        <h1 className="page__title">{col.title.toUpperCase()}</h1>
        <p className="page__lead">{col.intro}</p>
      </header>
      <GameGrid games={collectionGames(col)} label={col.title} />
      <nav className="more-lists" aria-label="More collections">
        <h2>More collections</h2>
        {collections
          .filter((c) => c.id !== col.id)
          .map((c) => (
            <Link key={c.id} to={collectionUrl(c.id)} className="chip chip--button">
              {c.title}
            </Link>
          ))}
      </nav>
    </div>
  );
}
