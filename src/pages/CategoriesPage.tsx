import { CategoryCard } from '../components/CategoryCard';
import { categories } from '../data/categories';
import { gamesInCategory, isPlayable } from '../data/games';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { staticMeta } from '../lib/seo';

export default function CategoriesPage() {
  useDocumentMeta(staticMeta.categories);
  return (
    <div className="page">
      <header className="page__head">
        <p className="eyebrow">Browse</p>
        <h1 className="page__title">CATEGORIES</h1>
      </header>
      <div className="cat-grid">
        {categories.map((c) => {
          const list = gamesInCategory(c.id);
          return <CategoryCard key={c.id} category={c} live={list.filter(isPlayable).length} />;
        })}
      </div>
    </div>
  );
}
