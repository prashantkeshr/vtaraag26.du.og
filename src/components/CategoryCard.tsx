import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Category } from '../types/game';
import { categoryUrl } from '../lib/routes';

export function CategoryCard({ category, live }: { category: Category; live: number }) {
  return (
    <Link to={categoryUrl(category.id)} className="cat-card" style={{ ['--cat-hue' as string]: category.hue }}>
      <span className="cat-card__geo" aria-hidden="true" />
      <span className="cat-card__top">
        <span className="eyebrow">{live > 0 ? `${live} ${live === 1 ? 'game' : 'games'}` : 'In development'}</span>
        <ArrowUpRight size={18} aria-hidden="true" />
      </span>
      <span className="cat-card__name">{category.name}</span>
      <span className="cat-card__desc">{category.description}</span>
    </Link>
  );
}
