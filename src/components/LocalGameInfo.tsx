import { langs, type LocalPage } from '../data/games/local';
import type { Game } from '../types/game';
import { LanguageLinks } from './LanguageLinks';

/** Game information in the language of the page. */
export function LocalGameInfo({ game, page }: { game: Game; page: LocalPage }) {
  const t = langs[page.lang];
  return (
    <article className="meta meta--local" lang={page.lang} dir={t.dir}>
      <div className="meta__main">
        <h1 className="meta__title">{page.name}</h1>
        <p className="meta__tagline">{page.summary}</p>
        <p className="meta__desc">{page.intro}</p>
        <p className="meta__aka">{t.note}</p>
        <LanguageLinks game={game} current={page.lang} />
        <div className="meta__block">
          <h2 className="meta__h">{t.how}</h2>
          <ol className="meta__steps">
            {page.how.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </div>
        <div className="meta__block">
          <h2 className="meta__h">{t.tips}</h2>
          <ul className="meta__tips">
            {page.tips.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
        <div className="meta__block">
          <h2 className="meta__h">{t.faq}</h2>
          <div className="faq">
            {page.faq.map((f) => (
              <div key={f.q}>
                <h3>{f.q}</h3>
                <p>{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
