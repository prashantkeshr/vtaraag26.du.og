import { Link } from 'react-router-dom';
import { categories, collections } from '../lib/seo';
import { categoryUrl, collectionUrl } from '../lib/routes';
import { LogoMark } from './Logo';

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <div className="logo">
            <LogoMark />
            <span className="logo__word">VOLTARA</span>
          </div>
          <p>Free games in your browser. No download, no account.</p>
        </div>
        <nav className="footer__links" aria-label="Browse games">
          {categories.map((c) => (
            <Link key={c.id} to={categoryUrl(c.id)}>
              {c.name}
            </Link>
          ))}
          {collections.map((c) => (
            <Link key={c.id} to={collectionUrl(c.id)}>
              {c.title}
            </Link>
          ))}
        </nav>
        <nav className="footer__links footer__links--site" aria-label="Footer">
          <Link to="/discover/">All games</Link>
          <Link to="/categories/">Categories</Link>
          <Link to="/privacy/">Privacy</Link>
          <Link to="/terms/">Terms</Link>
          <Link to="/about/">About</Link>
          <Link to="/contact/">Contact</Link>
          <a href="https://senses.dhurta.org" rel="noopener" title="Free photos, videos, music and 3D models">Senses</a>
        </nav>
        <p className="footer__copy mono">© {new Date().getFullYear()} VOLTARA · ENTER THE GAME.</p>
      </div>
    </footer>
  );
}
