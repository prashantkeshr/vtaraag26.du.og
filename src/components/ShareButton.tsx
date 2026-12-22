import { Share2 } from 'lucide-react';
import { gameUrl } from '../lib/routes';
import { asset } from '../lib/format';
import type { Game } from '../types/game';
import { useToast } from './Toast';

/** Native share sheet where available, otherwise copies the link. */
export function ShareButton({ game }: { game: Game }) {
  const toast = useToast();
  const share = async () => {
    const url = window.location.origin + asset(gameUrl(game.slug));
    if (navigator.share) {
      try {
        await navigator.share({ title: `${game.title} on VOLTARA`, text: game.tagline, url });
        return;
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast('Link copied');
    } catch {
      toast(`Copy this link: ${url}`);
    }
  };
  return (
    <button type="button" className="ctl ctl--icon" onClick={share} aria-label={`Share ${game.title}`} title="Share">
      <Share2 size={16} aria-hidden="true" />
    </button>
  );
}
