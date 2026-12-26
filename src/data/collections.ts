import type { Collection } from '../types/game';

/** Editorial lists with their own pages. Labels never imply usage statistics. */
export const collections: Collection[] = [
  {
    id: 'indoor-games',
    title: 'Indoor Games',
    description: 'Board, card, dice and cue games loved around the world.',
    intro: 'The games families keep in a cupboard, from many different places: carrom, ludo and snakes and ladders from India, call break and bagh-chal from Nepal, mahjong tiles from China, gomoku from Japan, backgammon from Persia and Turkey, and mancala from Africa and the Middle East. Play the computer or share one screen.',
    slugs: ['carrom', 'ludo', 'snakes-and-ladders', '8-ball-pool', 'chess', 'backgammon', 'dominoes', 'call-break', 'mahjong-solitaire', 'gomoku', 'mancala', 'checkers', 'reversi', 'bagh-chal', 'nine-mens-morris', 'five-dice', 'dots-and-boxes', 'air-hockey'],
  },
  {
    id: 'card-games',
    title: 'Card Games',
    description: 'Solitaire, trick-taking and patience games with a full deck.',
    intro: 'Five ways to play with a deck of cards. Klondike, Spider, FreeCell and Pyramid are for one person at your own pace, and Call Break puts you at a table with three computer players. No betting and no coins to buy.',
    slugs: ['solitaire', 'spider-solitaire', 'freecell', 'call-break', 'pyramid-solitaire'],
  },
  {
    id: 'classic-games',
    title: 'Classic Games',
    description: 'Timeless board, card and arcade games, rebuilt for the browser.',
    intro: 'The games everyone already knows how to play. Start a hand of solitaire, clear a minefield, or settle a game of checkers. Each one keeps the rules you remember and saves your best results on this device.',
    slugs: ['ludo', 'chess', 'carrom', 'solitaire', 'snakes-and-ladders', 'backgammon', 'dominoes', '8-ball-pool', 'snake', 'checkers', 'sweep-grid', 'tic-tac-toe', 'four-in-a-row', 'reversi', 'brick-breaker', 'block-drop', 'slide-puzzle', 'sudoku', 'word-guess', 'nine-mens-morris', 'dots-and-boxes', 'five-dice', 'pyramid-solitaire', 'tower-of-hanoi', 'star-defender'],
  },
  {
    id: 'brain-games',
    title: 'Brain Games',
    description: 'Logic, memory and number puzzles to keep you thinking.',
    intro: 'Puzzles that ask for a plan rather than fast fingers. Try sudoku for deduction, Target Nine for working memory, or Path Finder for spatial thinking. Most have several difficulty levels, and none of them needs an account.',
    slugs: ['sudoku', 'number-merge', 'path-finder', 'target-nine', 'memory-field', 'sweep-grid', 'block-shift', 'signal-switch', 'slide-puzzle', 'color-flood', 'sum-sprint', 'color-tap', 'chess', 'gomoku', 'mancala', 'freecell', 'nonogram', 'code-breaker', 'color-sort', 'line-link', 'box-pusher', 'tower-of-hanoi', 'bagh-chal'],
  },
  {
    id: 'word-games',
    title: 'Word & Typing Games',
    description: 'Search, spell and type.',
    intro: 'Three ways to play with words: find them in a themed grid, guess them from a clue, or type them against the clock. Good for vocabulary, spelling and keyboard practice.',
    slugs: ['word-search', 'word-guess', 'typing-sprint', 'color-tap'],
  },
  {
    id: 'quick-games',
    title: 'Quick Games',
    description: 'Short rounds for a five-minute break.',
    intro: 'Games you can finish before the kettle boils. They load in a moment, start with one tap, and a round usually lasts a minute or two.',
    slugs: ['reaction-core', 'neon-grid', 'snake', 'tic-tac-toe', 'stack-line', 'color-tap', 'precision-drop', 'typing-sprint', 'gravity-shift', 'vector-race', 'orbit-runner', 'pulse-dodge', 'fruit-slash', 'cricket-strike', 'hoop-shot', 'mole-tap', 'sky-hopper', 'canyon-run', 'road-hopper', 'piano-tap', 'air-hockey'],
  },
  {
    id: 'relaxing-games',
    title: 'Relaxing Games',
    description: 'No clock, no pressure.',
    intro: 'Slow the pace down. These games let you take as long as you like over each move, and most include undo or a fresh board whenever you want one.',
    slugs: ['mahjong-solitaire', 'solitaire', 'spider-solitaire', 'freecell', 'word-search', 'mini-golf', 'tile-collapse', 'path-finder', 'memory-field', 'block-shift', 'bubble-shooter', 'number-merge', 'block-puzzle', 'color-sort', 'nonogram', 'gem-swap', 'maze-escape', 'pyramid-solitaire', 'line-link'],
  },
];

const byId = new Map(collections.map((c) => [c.id, c]));
export const getCollection = (id: string | undefined): Collection | undefined => (id ? byId.get(id) : undefined);
