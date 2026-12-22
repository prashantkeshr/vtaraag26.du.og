import { GameBrowser } from '../components/GameBrowser';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { staticMeta } from '../lib/seo';

export default function DiscoverPage() {
  useDocumentMeta(staticMeta.discover);
  return (
    <div className="page">
      <header className="page__head">
        <p className="eyebrow">Library</p>
        <h1 className="page__title">DISCOVER GAMES</h1>
      </header>
      <GameBrowser />
    </div>
  );
}
